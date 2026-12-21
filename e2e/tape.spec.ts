import { expect, test, type Page } from '@playwright/test'

/** The pitch tape, found the way assistive technology finds it (docs/specs/pitch-tape.md, AC21). */
const tape = (page: Page) => page.getByRole('img', { name: 'Pitch over the last 10 seconds' })

/**
 * How many of the tape's pixels are drawn in each of the theme's tape colours, as the theme has them now.
 * Time: O(p) in the canvas's pixels. Space: O(p) for the copy of them.
 */
const drawn = (page: Page) =>
  page.evaluate(() => {
    const canvas = document.querySelector('canvas')!
    const { data } = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height)
    /** A theme colour as the browser resolves it: red, green and blue. */
    const colour = (token: string) => {
      const probe = Object.assign(document.createElement('span'), { style: `color: var(${token})` })
      document.body.append(probe)
      const [red, green, blue] = getComputedStyle(probe).color.match(/\d+/g)!.map(Number)
      probe.remove()
      return [red, green, blue]
    }
    const tokens = { line: '--color-tape-line', sa: '--color-tape-sa', allowed: '--color-tape-allowed', varjit: '--color-tape-varjit' }
    const wanted = Object.entries(tokens).map(([name, token]) => ({ name, rgb: colour(token) }))
    const counts: Record<string, number> = Object.fromEntries(wanted.map(({ name }) => [name, 0]))
    data.forEach((_value, index) => {
      if (index % 4 !== 0 || data[index + 3] !== 255) return
      const match = wanted.find(({ rgb }) => rgb[0] === data[index] && rgb[1] === data[index + 1] && rgb[2] === data[index + 2])
      if (match) counts[match.name] += 1
    })
    return counts
  })

test('pitch tape AC4, AC15, AC19: before listening it shows the grid alone, in the theme\'s colours, with no line for a varjit swara', async ({ page }) => {
  await page.goto('./')
  await expect(tape(page)).toBeVisible()
  await expect.poll(async () => (await drawn(page)).sa).toBeGreaterThan(0)
  const pixels = await drawn(page)
  expect(pixels.allowed).toBeGreaterThan(0)
  expect(pixels.varjit).toBe(0)
  expect(pixels.line).toBe(0)
})

test('pitch tape AC1, AC19: while the singer sings it draws the line, in the line colour', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'Start listening' }).click()
  await expect.poll(async () => (await drawn(page)).line, { timeout: 15_000 }).toBeGreaterThan(200)
})

test('pitch tape AC4: when listening stops the line is cleared', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'Start listening' }).click()
  await expect.poll(async () => (await drawn(page)).line, { timeout: 15_000 }).toBeGreaterThan(200)
  await page.getByRole('button', { name: 'Stop listening' }).click()
  await expect.poll(async () => (await drawn(page)).line).toBe(0)
})

test('pitch tape AC18, AC19: choosing another raga redraws the grid at once, in that raga\'s colours', async ({ page }) => {
  await page.goto('./')
  await expect.poll(async () => (await drawn(page)).sa).toBeGreaterThan(0)
  const yaman = await drawn(page)
  await page.getByRole('tablist', { name: 'Raga' }).getByRole('tab', { name: 'Todi' }).click()
  // The colours are read afresh after the change, so this counts pixels in Todi's own Sa colour.
  await expect.poll(async () => (await drawn(page)).sa).toBeGreaterThan(0)
  const todi = await drawn(page)
  // Todi's Sa colour is Yaman's line colour and the tape is paused, so nothing else is drawn in it.
  expect(todi.sa).toBe(yaman.sa)
  expect(todi.line).toBe(0)
})

test('pitch tape AC20: on a high-density screen the canvas is drawn at the device\'s pixel ratio', async ({ browser }) => {
  const context = await browser.newContext({ deviceScaleFactor: 2, viewport: { width: 390, height: 844 } })
  const page = await context.newPage()
  await page.goto('./')
  await expect(tape(page)).toBeVisible()
  await expect.poll(() => page.evaluate(() => document.querySelector('canvas')!.width / document.querySelector('canvas')!.clientWidth)).toBe(2)
  await context.close()
})

test('pitch tape AC21: is named in Hindi once Hindi is chosen', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('radio', { name: 'हिन्दी' }).click()
  await expect(page.getByRole('img', { name: 'पिछले 10 सेकंड का सुर' })).toBeVisible()
})

test('pitch tape AC22: at 390 pixels wide the whole tape is on the screen\'s width and the page does not scroll sideways', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./')
  const box = await tape(page).boundingBox()
  expect(box!.x).toBeGreaterThanOrEqual(0)
  expect(box!.x + box!.width).toBeLessThanOrEqual(390)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)
})
