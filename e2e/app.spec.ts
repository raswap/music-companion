import { expect, test, type Page } from '@playwright/test'
import { INTONATION } from '../src/constants/intonation.ts'
import { LADDER_BLOCK } from '../src/features/sargam-ladder/constants/ladder.ts'

/**
 * End-to-end tests against the production build. Chromium's microphone is a
 * looping recording of a synthetic singer (see e2e/singer.ts): the Yaman
 * aroha, then a held shuddh Ma. Because the loop may be at any point when a
 * test starts listening, assertions are about which states are seen within
 * one loop, not their order.
 */

const LOOP_MS = 17_600

/** Fail the test on any console error or uncaught exception. */
function trackErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`)
  })
  return errors
}

/** The sur meter, found the way assistive technology finds it. */
const surMeter = (page: Page) => page.getByRole('group', { name: 'Sur meter' })

/** Record every (swara label, meter state) pair and alert text the UI shows. */
async function recordStates(page: Page): Promise<void> {
  await page.evaluate(() => {
    const w = window as unknown as { __states: Set<string>; __alerts: Set<string> }
    w.__states = new Set()
    w.__alerts = new Set()
    setInterval(() => {
      const meter = document.querySelector('[aria-label="Sur meter"]')
      const name = meter?.querySelector('[data-part="swara"]')?.textContent?.trim() ?? ''
      if (name) w.__states.add(`${name}|${meter?.getAttribute('data-state')}`)
      const alert = document.querySelector('[role="alert"]')?.textContent?.trim()
      if (alert) w.__alerts.add(alert)
    }, 40)
  })
}
const states = (page: Page) => page.evaluate(() => [...(window as unknown as { __states: Set<string> }).__states])
const alerts = (page: Page) => page.evaluate(() => [...(window as unknown as { __alerts: Set<string> }).__alerts])

/** A raga's tab on the raga card. */
const ragaTab = (page: Page, name: string) => page.getByRole('tablist', { name: 'Raga' }).getByRole('tab', { name })

test('loads cleanly and shows the practice screen', async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto('./')
  await expect(page).toHaveTitle('Music Companion')
  await expect(page.getByRole('heading', { name: 'Music Companion' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Start listening' })).toBeVisible()
  await expect(ragaTab(page, 'Yaman')).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByRole('img', { name: 'Pitch over the last 10 seconds' })).toBeVisible()
  expect(errors).toEqual([])
})

test('Yaman: every swara of the aroha is heard in tune and shuddh Ma is flagged', async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto('./')
  await page.getByRole('button', { name: 'Start listening' }).click()
  await expect(page.getByRole('button', { name: 'Stop listening' })).toBeVisible()
  await expect(page.locator('.input-level')).toBeVisible()
  await recordStates(page)

  const expected = ['Sa', 'Re', 'Ga', 'Ma♯', 'Pa', 'Dha', 'Ni'].map((s) => `${s}|${INTONATION.IN_TUNE}`)
  await expect
    .poll(() => states(page), { timeout: LOOP_MS + 12_000, intervals: [500] })
    .toEqual(expect.arrayContaining([...expected, `Ma|${INTONATION.OUT_OF_RAGA}`]))
  await expect
    .poll(() => alerts(page), { timeout: LOOP_MS + 12_000, intervals: [500] })
    .toEqual(expect.arrayContaining(['Ma is varjit in Yaman. Use tivra Ma.']))

  // Nothing in the aroha may be reported as out of raga except shuddh Ma.
  const outOfRaga = (await states(page)).filter((s) => s.endsWith(`|${INTONATION.OUT_OF_RAGA}`))
  expect(outOfRaga).toEqual([`Ma|${INTONATION.OUT_OF_RAGA}`])
  expect(errors).toEqual([])
})

test('Todi: shuddh Re, Ga and Dha are flagged, tivra Ma and Ni are accepted', async ({ page }) => {
  await page.goto('./')
  await ragaTab(page, 'Todi').click()
  await expect(page.getByRole('alert')).toHaveCount(0)
  await page.getByRole('button', { name: 'Start listening' }).click()
  await recordStates(page)

  await expect
    .poll(() => states(page), { timeout: LOOP_MS + 12_000, intervals: [500] })
    .toEqual(
      expect.arrayContaining([
        ...['Sa', 'Ma♯', 'Pa', 'Ni'].map((s) => `${s}|${INTONATION.IN_TUNE}`),
        ...['Re', 'Ga', 'Dha', 'Ma'].map((s) => `${s}|${INTONATION.OUT_OF_RAGA}`),
      ]),
    )
  await expect
    .poll(() => alerts(page), { timeout: LOOP_MS + 12_000, intervals: [500] })
    .toEqual(expect.arrayContaining(['Re is varjit in Todi. Use komal Re.', 'Ma is varjit in Todi. Use tivra Ma.']))
})

test('sur meter AC1, AC16: is a labelled group that says "Paused" until listening starts', async ({ page }) => {
  await page.goto('./')
  await expect(surMeter(page)).toBeVisible()
  await expect(surMeter(page).getByRole('status')).toHaveText('Paused')
  await expect(surMeter(page).locator('[data-part="needle"]')).toHaveCount(0)
})

test('sur meter AC10: the needle is at the angle of the reading on screen', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'Start listening' }).click()
  const needle = surMeter(page).locator('[data-part="needle"]')
  await expect(needle).toBeVisible({ timeout: LOOP_MS })
  // The singer has vibrato, so the reading moves all the time. Compare where
  // the needle is drawn with where the reading says it should be.
  const gaps = await page.evaluate(async () => {
    const pause = () => new Promise((resolve) => setTimeout(resolve, 50))
    const gap = () => {
      const el = document.querySelector<SVGElement>('[data-part="needle"]')
      return el ? Math.abs(parseFloat(getComputedStyle(el).rotate) - parseFloat(el.style.rotate)) : 0
    }
    const sample = async (left: number, seen: number[]): Promise<number[]> => (left === 0 ? seen : (await pause(), sample(left - 1, [...seen, gap()])))
    return sample(30, [])
  })
  expect(Math.max(...gaps)).toBeLessThan(0.5)
})

test('sur meter AC17: nothing turns or pulses with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./')
  await page.getByRole('button', { name: 'Start listening' }).click()
  const needle = surMeter(page).locator('[data-part="needle"]')
  await expect(needle).toBeVisible({ timeout: LOOP_MS })
  const ticks = surMeter(page).locator('[data-part="ticks"]')
  expect(await ticks.evaluate((el) => getComputedStyle(el).animationName)).toBe('none')
})

test('sur meter AC18: the whole dial fits a screen 390 pixels wide', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./')
  const box = await surMeter(page).boundingBox()
  expect(box!.x).toBeGreaterThanOrEqual(0)
  expect(box!.x + box!.width).toBeLessThanOrEqual(390)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
})

/** The sargam ladder, found the way assistive technology finds it. */
const ladder = (page: Page) => page.getByRole('list', { name: 'Sargam ladder' })
const ladderLabels = (page: Page) => ladder(page).getByRole('listitem').locator('[data-part="swara"]').allTextContents()

test('sargam ladder AC1, AC11: lists the raga from Sa to upper Sa and follows a change of raga', async ({ page }) => {
  await page.goto('./')
  expect(await ladderLabels(page)).toEqual(['Sa', 'Re', 'Ga', 'Ma♯', 'Pa', 'Dha', 'Ni', 'Sa'])
  await ragaTab(page, 'Todi').click()
  expect(await ladderLabels(page)).toEqual(['Sa', 'Re♭', 'Ga♭', 'Ma♯', 'Pa', 'Dha♭', 'Ni', 'Sa'])
})

test('sargam ladder AC3, AC13: a column on a wide screen, a row that fits on a phone', async ({ page }) => {
  await page.goto('./')
  const ends = async () => {
    const all = await ladder(page).getByRole('listitem').evaluateAll((items) => items.map((item) => item.getBoundingClientRect()).map(({ left, top }) => ({ left, top })))
    return { lowerSa: all[0], upperSa: all[all.length - 1] }
  }
  const wide = await ends()
  expect(wide.lowerSa.top).toBeGreaterThan(wide.upperSa.top) // a column, the lower Sa at the bottom
  expect(wide.lowerSa.left).toBe(wide.upperSa.left)

  await page.setViewportSize({ width: 390, height: 844 })
  const narrow = await ends()
  expect(narrow.lowerSa.left).toBeLessThan(narrow.upperSa.left) // a row, the lower Sa at the left
  expect(narrow.lowerSa.top).toBe(narrow.upperSa.top)
  const boxes = await ladder(page).getByRole('listitem').evaluateAll((items) => items.map((item) => item.getBoundingClientRect()).map(({ left, right }) => ({ left, right })))
  expect(boxes).toHaveLength(8)
  expect(boxes.every(({ left, right }) => left >= 0 && right <= 390)).toBe(true)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
})

test('sargam ladder AC5, AC7, AC8, AC10: marks what is sung and never disagrees with the sur meter', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'Start listening' }).click()
  // Sample the ladder and the meter together, from the same frame.
  await page.evaluate(
    ({ BLOCK, METER }) => {
      const w = window as unknown as { __ladder: Set<string>; __clashes: Set<string> }
      w.__ladder = new Set()
      w.__clashes = new Set()
      /** The meter states that go with each kind of sung block (AC10). */
      const agrees: Record<string, string[]> = {
        [BLOCK.IN_TUNE]: [METER.IN_TUNE],
        [BLOCK.OFF_PITCH]: [METER.SLIGHTLY_OFF, METER.OFF],
        [BLOCK.VARJIT]: [METER.OUT_OF_RAGA],
      }
      const singing = Object.values(METER) as string[]
      setInterval(() => {
        const meter = document.querySelector('[aria-label="Sur meter"]')?.getAttribute('data-state') ?? ''
        const blocks = [...document.querySelectorAll('[aria-label="Sargam ladder"] [role="listitem"]')]
        blocks
          .map((block) => `${block.querySelector('[data-part="swara"]')?.textContent}|${block.getAttribute('data-state')}`)
          .filter((entry) => !entry.endsWith(`|${BLOCK.REST}`))
          .forEach((entry) => w.__ladder.add(entry))
        const sung = blocks.find((block) => block.getAttribute('aria-current'))?.getAttribute('data-state')
        // With a sung block the meter must be in a matching state; with none it must not be reading a swara.
        const ok = sung ? agrees[sung].includes(meter) : !singing.includes(meter)
        if (!ok) w.__clashes.add(`ladder ${sung ?? 'at rest'} with meter ${meter}`)
      }, 40)
    },
    { BLOCK: LADDER_BLOCK, METER: INTONATION },
  )
  const seen = () => page.evaluate(() => [...(window as unknown as { __ladder: Set<string> }).__ladder])
  await expect
    .poll(seen, { timeout: LOOP_MS + 12_000, intervals: [500] })
    .toEqual(
      expect.arrayContaining([
        ...['Sa', 'Re', 'Ga', 'Ma♯', 'Pa', 'Dha', 'Ni'].map((s) => `${s}|${LADDER_BLOCK.IN_TUNE}`),
        `Ma|${LADDER_BLOCK.VARJIT}`,
        `Ma♯|${LADDER_BLOCK.USE_INSTEAD}`,
      ]),
    )
  expect(await page.evaluate(() => [...(window as unknown as { __clashes: Set<string> }).__clashes])).toEqual([])
})

test('sargam ladder AC12: the lit block does not pulse with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./')
  await page.getByRole('button', { name: 'Start listening' }).click()
  const lit = ladder(page).locator(`[data-state="${LADDER_BLOCK.IN_TUNE}"]`)
  await expect(lit).toBeVisible({ timeout: LOOP_MS })
  expect(await lit.evaluate((el) => getComputedStyle(el).animationName)).toBe('none')
})

test('microphone: devices are listed after permission and can be switched while listening', async ({ page }) => {
  await page.goto('./')
  await expect(page.locator('#mic-device option')).toHaveCount(1)
  await page.getByRole('button', { name: 'Start listening' }).click()
  await expect.poll(() => page.locator('#mic-device option').count()).toBeGreaterThan(1)

  const values = await page.locator('#mic-device option').evaluateAll((os) => os.map((o) => (o as HTMLOptionElement).value))
  await page.selectOption('#mic-device', values[1])
  await expect(page.getByRole('button', { name: 'Stop listening' })).toBeVisible()
  await expect(page.locator('#mic-device')).toHaveValue(values[1])

  await page.locator('#mic-echo-cancellation').uncheck()
  await expect(page.getByRole('button', { name: 'Stop listening' })).toBeVisible()
  await expect(page.locator('.feedback .error')).toHaveCount(0)
})

test('tanpura: recordings load and follow the chosen Sa and instrument', async ({ page }) => {
  const errors = trackErrors(page)
  const audio: Array<{ url: string; status: number }> = []
  page.on('response', (r) => {
    if (r.url().includes('/tanpura/')) audio.push({ url: r.url(), status: r.status() })
  })
  await page.goto('./')
  const hint = page.locator('.panel .hint').first()
  const sa = page.locator('.panel select')

  await page.getByRole('button', { name: 'Play' }).click()
  await expect(hint).toHaveText('Acoustic tanpura (recorded in C#), as recorded')

  // A female Sa is served by the same recording an octave down, not a large upward shift.
  await sa.nth(0).selectOption('A')
  await expect(hint).toHaveText('Acoustic tanpura (recorded in C#), down 4 semitones')

  await page.selectOption('#tanpura-instrument', { label: '8-string tambura (recorded in D#)' })
  await sa.nth(0).selectOption('E')
  await expect(hint).toHaveText('8-string tambura (recorded in D#), up 1 semitone')

  await page.getByRole('button', { name: 'Stop' }).click()
  await expect(page.getByRole('button', { name: 'Play' })).toBeVisible()

  expect(audio.length).toBeGreaterThanOrEqual(2)
  expect(audio.filter((a) => a.status >= 400)).toEqual([])
  expect(errors).toEqual([])
})

const primaryColour = (page: Page) => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim())

test('raga card AC1, AC2, AC9: one tab per raga; choosing one moves the page and its colours to that raga', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByRole('tablist', { name: 'Raga' }).getByRole('tab')).toHaveText(['Yaman', 'Todi'])
  await expect(page.locator('html')).toHaveAttribute('data-raga', 'yaman')
  const yamanColour = await primaryColour(page)

  await ragaTab(page, 'Todi').click()
  await expect(ragaTab(page, 'Todi')).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('html')).toHaveAttribute('data-raga', 'todi')
  expect(await primaryColour(page)).not.toBe(yamanColour)
  expect(await ladderLabels(page)).toEqual(['Sa', 'Re♭', 'Ga♭', 'Ma♯', 'Pa', 'Dha♭', 'Ni', 'Sa'])
})

test('raga card AC3: the arrow keys move between the tabs and Enter chooses', async ({ page }) => {
  await page.goto('./')
  await ragaTab(page, 'Yaman').focus()
  await page.keyboard.press('ArrowRight')
  await expect(ragaTab(page, 'Todi')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(ragaTab(page, 'Todi')).toHaveAttribute('aria-selected', 'true')
})

test('raga card AC5 to AC8: on a wide screen it outlines the raga', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('./')
  const card = page.locator('[data-slot="tabs"]')
  await expect(card.locator('[data-part="name"]')).toHaveText('Yaman')
  await expect(card.locator('[data-part="when"]')).toHaveText('Evening · Kalyan thaat')
  await expect(card.locator('[data-part="aroha"] [data-part="step"]')).toHaveText(['Ni', 'Re', 'Ga', 'Ma♯', 'Dha', 'Ni', 'Sa'])
  await expect(card.locator('[data-part="vadi"]')).toHaveText('Vadi Ga · Samvadi Ni')
  await expect(card.locator('[data-part="description"]')).toBeVisible()
})

test('raga card AC12: on a phone it is a strip of the tabs and the aroha, and the page does not scroll sideways', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./')
  await expect(ragaTab(page, 'Yaman')).toBeInViewport()
  await expect(ragaTab(page, 'Todi')).toBeInViewport()
  await expect(page.locator('[data-part="aroha"]')).toBeVisible()
  await expect(page.locator('[data-slot="tabs"] [data-part="description"]')).toBeHidden()
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)
})

test('choices survive a reload', async ({ page }) => {
  await page.goto('./')
  await ragaTab(page, 'Todi').click()
  await page.selectOption('#tanpura-instrument', { label: 'Flat tanpura (recorded in E)' })
  await page.locator('#tanpura-brightness').fill('-6')
  await page.locator('#mic-echo-cancellation').uncheck()

  await page.reload()
  await expect(ragaTab(page, 'Todi')).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('#tanpura-instrument option:checked')).toHaveText('Flat tanpura (recorded in E)')
  await expect(page.locator('#tanpura-brightness')).toHaveValue('-6')
  await expect(page.locator('#mic-echo-cancellation')).not.toBeChecked()
})
