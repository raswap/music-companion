import { expect, test, type Locator, type Page } from '@playwright/test'

/**
 * Swara labels follow the language where they are shown in one script (docs/specs/swara-script.md).
 */

const hindi = (page: Page) => page.getByRole('radio', { name: 'हिन्दी' })
const english = (page: Page) => page.getByRole('radio', { name: 'English' })
const ragaCard = (page: Page) => page.locator('[data-slot="tabs"]')
const steps = (page: Page, row: 'aroha' | 'avaroha') => ragaCard(page).locator(`[data-part="${row}"] [data-part="step"]`)

/**
 * The height of the mark drawn on each label, by where it is drawn: 0 where there is none.
 * Time: O(l) in the labels. Space: O(l).
 */
const marks = (labels: Locator) =>
  labels.evaluateAll((elements) =>
    elements.map((element) => {
      const drawn = (pseudo: string) => (getComputedStyle(element, pseudo).content === 'none' ? 0 : Number.parseFloat(getComputedStyle(element, pseudo).height))
      return { below: drawn('::after') > 0, above: drawn('::before') > 0 }
    }),
  )

test('AC1, AC4: in Hindi the raga card writes the aroha and the avaroha in Devanagari, with the stroke above tivra Ma', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('./')
  await hindi(page).click()

  await expect(steps(page, 'aroha')).toHaveText(['नि', 'रे', 'ग', 'म', 'ध', 'नि', 'सा'])
  await expect(steps(page, 'avaroha')).toHaveText(['सा', 'नि', 'ध', 'प', 'म', 'ग', 'रे', 'सा'])
  const drawn = await marks(steps(page, 'aroha'))
  expect(drawn.map((mark) => mark.above)).toEqual([false, false, false, true, false, false, false])
  expect(drawn.some((mark) => mark.below)).toBe(false)
})

test('AC4: in Hindi the komal swaras of Todi have the line below them', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('./')
  await hindi(page).click()
  await page.getByRole('tab', { name: 'तोड़ी' }).click()

  await expect(steps(page, 'avaroha')).toHaveText(['सा', 'नि', 'ध', 'प', 'म', 'ग', 'रे', 'सा'])
  const drawn = await marks(steps(page, 'avaroha'))
  expect(drawn.map((mark) => mark.below)).toEqual([false, false, true, false, false, true, true, false])
  expect(drawn.map((mark) => mark.above)).toEqual([false, false, false, false, true, false, false, false])
})

test('AC5, AC6: in English they are Latin, and changing the language changes them at once with no reload and no request', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('./')
  await expect(steps(page, 'aroha')).toHaveText(['Ni', 'Re', 'Ga', 'Ma♯', 'Dha', 'Ni', 'Sa'])
  expect((await marks(steps(page, 'aroha'))).some((mark) => mark.above || mark.below)).toBe(false)
  await page.evaluate(() => Object.assign(window, { __sameDocument: true }))
  const requests: string[] = []
  page.on('request', (request) => requests.push(request.url()))

  await hindi(page).click()
  await expect(steps(page, 'aroha')).toHaveText(['नि', 'रे', 'ग', 'म', 'ध', 'नि', 'सा'])
  await english(page).click()
  await expect(steps(page, 'aroha')).toHaveText(['Ni', 'Re', 'Ga', 'Ma♯', 'Dha', 'Ni', 'Sa'])

  expect(await page.evaluate(() => '__sameDocument' in window)).toBe(true)
  expect(requests).toEqual([])
})

const tanpura = (page: Page, name = 'Tanpura') => page.getByRole('region', { name })
const stringLabels = (region: Locator) => region.locator('[data-part="string"] [data-part="label"]')
/**
 * Where each string's line is laid out across the board.
 * Time: O(s) in the strings. Space: O(s).
 */
const stringPlaces = (region: Locator) =>
  region.locator('[data-part="string"] [data-part="line"]').evaluateAll((lines) => lines.map((line) => Math.round(line.getBoundingClientRect().left)))

test('AC3: in Hindi the tanpura labels its strings in Devanagari, keeps the mandra dots, and offers प, म and नि', async ({ page }) => {
  await page.goto('./')
  await expect(stringLabels(tanpura(page))).toHaveText(['Pa', 'Sa', 'Sa', 'Sa'])
  await hindi(page).click()
  const region = tanpura(page, 'तानपूरा')

  await expect(stringLabels(region)).toHaveText(['प', 'सा', 'सा', 'सा'])
  const dots = await region.locator('[data-part="string"] [data-part="dot"]').evaluateAll((all) => all.map((dot) => getComputedStyle(dot).visibility))
  expect(dots).toEqual(['visible', 'hidden', 'hidden', 'visible'])
  const choice = region.getByRole('radiogroup', { name: 'पहला तार' })
  await expect(choice.getByRole('radio')).toHaveText(['प', 'म', 'नि'])

  await choice.getByRole('radio', { name: 'नि' }).click()
  await expect(stringLabels(region)).toHaveText(['नि', 'सा', 'सा', 'सा'])
})

test('AC10: the strings stay where they are when the language changes, and the tanpura fits at 390 pixels in Hindi', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./')
  const inEnglish = await stringPlaces(tanpura(page))
  await hindi(page).click()
  await expect(stringLabels(tanpura(page, 'तानपूरा')).first()).toHaveText('प')

  expect(await stringPlaces(tanpura(page, 'तानपूरा'))).toEqual(inEnglish)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)
})

const tape = (page: Page) => page.locator('canvas[role="img"]')
/**
 * What the tape has drawn in its label column, the left edge the grid lines start after: how many pixels are
 * drawn at all, and the typeface the labels are set in.
 * Time: O(p) in the column's pixels. Space: O(p).
 */
const tapeLabels = (page: Page) =>
  tape(page).evaluate((canvas: HTMLCanvasElement) => {
    const style = getComputedStyle(canvas)
    const column = Math.round(3 * Number.parseFloat(style.fontSize) * (canvas.width / canvas.clientWidth))
    const { data } = canvas.getContext('2d')!.getImageData(0, 0, column, canvas.height)
    const drawn = data.filter((value, index) => index % 4 === 3 && value > 0).length
    /** The first family of a font list, without the quotes a browser may or may not keep. */
    const first = (families: string) => families.split(',')[0].trim().replaceAll('"', '')
    const face = (token: string) => first(getComputedStyle(document.documentElement).getPropertyValue(token))
    return { drawn, family: first(style.fontFamily), figures: face('--font-mono'), text: face('--font-sans') }
  })

test('AC2, AC6: the tape writes its labels in the text face in Hindi, and going back to English draws exactly what was there', async ({ page }) => {
  await page.goto('./')
  await expect.poll(async () => (await tapeLabels(page)).drawn).toBeGreaterThan(0)
  const inEnglish = await tapeLabels(page)
  expect(inEnglish.family).toBe(inEnglish.figures)

  await hindi(page).click()
  await expect.poll(async () => (await tapeLabels(page)).family).toBe(inEnglish.text)
  await expect.poll(async () => (await tapeLabels(page)).drawn).not.toBe(inEnglish.drawn)
  expect((await tapeLabels(page)).drawn).toBeGreaterThan(0)

  await english(page).click()
  await expect.poll(async () => (await tapeLabels(page)).drawn).toBe(inEnglish.drawn)
})

test('AC2, AC10: no grid line runs through the label column, and the tape is the same size in both languages', async ({ page }) => {
  await page.goto('./')
  await expect.poll(async () => (await tapeLabels(page)).drawn).toBeGreaterThan(0)
  const size = await tape(page).boundingBox()
  // A grid line is one colour across the whole width; in the column only the labels are drawn, so no row of it is filled from side to side.
  const filledRows = await tape(page).evaluate((canvas: HTMLCanvasElement) => {
    const column = Math.round(3 * Number.parseFloat(getComputedStyle(canvas).fontSize) * (canvas.width / canvas.clientWidth))
    const { data } = canvas.getContext('2d')!.getImageData(0, 0, column, canvas.height)
    const rows = Array.from({ length: canvas.height }, (_row, y) => data.slice(y * column * 4, (y + 1) * column * 4))
    return rows.filter((row) => row.every((value, index) => index % 4 !== 3 || value > 0)).length
  })
  expect(filledRows).toBe(0)

  await hindi(page).click()
  await expect.poll(async () => (await tapeLabels(page)).family).not.toBe((await tapeLabels(page)).figures)
  expect(await tape(page).boundingBox()).toEqual(size)
})

const WIDTHS = [
  { name: 'a phone', width: 390, height: 844 },
  // The raga card's narrowest column in the three-column layout (docs/specs/practice-layout.md).
  { name: 'a small laptop', width: 1024, height: 768 },
  { name: 'a desktop', width: 1280, height: 900 },
]

WIDTHS.forEach(({ name, width, height }) => {
  test(`AC10: on ${name} the raga card is the same size in both languages and both ragas, and the page does not scroll sideways`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('./')
    const inEnglish = await ragaCard(page).boundingBox()
    await hindi(page).click()
    await expect(steps(page, 'aroha').first()).toHaveText('नि')
    expect(await ragaCard(page).boundingBox()).toEqual(inEnglish)

    // Todi's swaras carry signs and its words differ, so its card is measured too.
    await page.getByRole('tab', { name: 'तोड़ी' }).click()
    await expect(steps(page, 'aroha').first()).toHaveText('सा')
    expect(await ragaCard(page).boundingBox()).toEqual(inEnglish)
    await english(page).click()
    await expect(steps(page, 'aroha').first()).toHaveText('Sa')
    expect(await ragaCard(page).boundingBox()).toEqual(inEnglish)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)
  })
})
