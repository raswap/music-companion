import { expect, test, type Page } from '@playwright/test'

/**
 * The screen must hold still while the singer sings (docs/specs/stable-layout.md).
 * These tests watch parts of the page for one full loop of the test singer and
 * collect every place each part is ever laid out at. A part that holds still
 * has one. The place is where layout puts the part, before any transform: a
 * shake or a button's press is drawn with a transform and moves nothing else.
 */

const LOOP_MS = 17_600

/**
 * Starts listening and the tanpura, both of them the singer's own acts, which may move things once.
 * The tanpura plays through every layout test (docs/specs/tanpura.md, AC16).
 */
async function startSinging(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Start listening' }).click()
  await expect(page.getByRole('button', { name: 'Stop listening' })).toBeVisible()
  await page.getByRole('button', { name: 'Play tanpura' }).click()
  await expect(page.getByRole('button', { name: 'Stop tanpura' })).toBeVisible()
}

/** What must not move, by the name it is reported under. */
const HELD_STILL = {
  dial: '[aria-label="Sur meter"] :has(> svg)',
  'line beside the dial': '[aria-label="Sur meter"] [data-part="reading"]',
  'line under the dial': '[aria-label="Sur meter"] [data-part="line"]',
  swara: '[aria-label="Sur meter"] [data-part="swara"]',
  devanagari: '[aria-label="Sur meter"] [data-part="devanagari"]',
  cents: '[aria-label="Sur meter"] [data-part="cents"]',
  pill: '[aria-label="Sur meter"] [data-part="pill"]',
  'listen button': 'button[data-slot="button"]',
  'pitch tape': 'canvas',
  'microphone settings': '[data-part="mic-settings"]',
  'tanpura board': '[data-part="board"]',
  'tanpura status line': '[data-part="notice"]',
  'first string': '[role="region"][data-state] [data-slot="segmented-control"]',
  octave: '[data-voice] [data-slot="segmented-control"]',
  'Sa line': '[data-voice] [data-part="line"]',
  'voice button': '[data-voice] [data-part="voice"]',
  'line under the voice button': '[data-voice] [data-part="hint"]',
  ...Object.fromEntries(
    ['S', 'R', 'G', 'M', 'P', 'D', 'N', 'S-upper'].map((key) => [`ladder block ${key}`, `[aria-label="Sargam ladder"] [data-key="${key}"]`]),
  ),
}

/**
 * Starts collecting, on every frame, the place of each watched part that is on the page.
 * Time: O(p · d) per frame for p watched parts at depth d. Space: O(p · b) for the b places each is seen at.
 */
async function watchPlaces(page: Page): Promise<void> {
  await page.evaluate((parts) => {
    const seen: Record<string, Set<string>> = Object.fromEntries(Object.keys(parts).map((name) => [name, new Set<string>()]))
    Object.assign(window, { __places: seen })
    /** Where layout puts an element on the page: its offsets summed up through its offset parents. */
    const place = (element: HTMLElement | null, left = 0, top = 0): string =>
      element ? place(element.offsetParent as HTMLElement | null, left + element.offsetLeft, top + element.offsetTop) : `${left},${top}`
    /** A ladder block must keep its size as well as its place. */
    const size = (name: string, element: HTMLElement) => (name.startsWith('ladder block') ? ` ${element.offsetWidth}x${element.offsetHeight}` : '')
    const sample = () => {
      Object.entries(parts).forEach(([name, selector]) => {
        const element = document.querySelector<HTMLElement>(selector)
        if (element) seen[name].add(place(element) + size(name, element))
      })
      requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
  }, HELD_STILL)
}

/**
 * The parts seen at more than one place, with the places. Empty when everything held still.
 * Time: O(p · b) for p parts seen at b places each. Space: O(p · b).
 */
const moved = (page: Page) =>
  page.evaluate(() =>
    Object.entries((window as unknown as { __places: Record<string, Set<string>> }).__places)
      .filter(([, places]) => places.size > 1)
      .map(([name, places]) => `${name}: ${[...places].join(' | ')}`),
  )

/**
 * The parts that were never on the page while watched: a selector that matches nothing proves nothing.
 * Time: O(p) in the watched parts. Space: O(p).
 */
const neverSeen = (page: Page) =>
  page.evaluate(() =>
    Object.entries((window as unknown as { __places: Record<string, Set<string>> }).__places)
      .filter(([, places]) => places.size === 0)
      .map(([name]) => name),
  )

const WIDTHS = [
  { name: 'a phone', width: 390, height: 844 },
  { name: 'a small laptop', width: 1024, height: 768 },
  { name: 'a desktop', width: 1280, height: 900 },
]

WIDTHS.forEach(({ name, width, height }) => {
  test(`stable layout AC2 to AC5, AC7, AC8: on ${name} the dial, its lines and what is inside it, the ladder's blocks, the listen button, the tape, the tanpura and the Sa control hold still through a loop of singing`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('./')
    // Watch from after the start.
    await startSinging(page)
    await page.waitForTimeout(600)
    await watchPlaces(page)
    await page.waitForTimeout(LOOP_MS + 1_500)
    expect(await neverSeen(page)).toEqual([])
    expect(await moved(page)).toEqual([])
  })
})

test('stable layout AC6: the raga alert is shown in the line under the dial', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'Start listening' }).click()
  const line = page.locator('[aria-label="Sur meter"] [data-part="line"]')
  await expect(line.getByRole('alert')).toBeVisible({ timeout: 30_000 })
})

WIDTHS.forEach(({ name, width, height }) => {
  test(`stable layout AC7: on ${name} the varjit block is in its strip, clear of the ladder's own blocks`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('./')
    await page.getByRole('button', { name: 'Start listening' }).click()
    const ladder = page.getByRole('list', { name: 'Sargam ladder' })
    const varjit = ladder.locator('[data-key="m"]')
    await expect(varjit).toBeVisible({ timeout: 30_000 })
    const [block, own] = await Promise.all([varjit.boundingBox(), ladder.locator('[data-key="G"]').boundingBox()])
    const [lowerSa, upperSa] = await Promise.all([ladder.locator('[data-key="S"]').boundingBox(), ladder.locator('[data-key="S-upper"]').boundingBox()])
    // Below the row on a phone, beside the column on a wide screen: never among the blocks.
    const clear = width < 768 ? block!.y >= own!.y + own!.height : block!.x >= own!.x + own!.width
    expect(clear).toBe(true)
    // And within the ladder's own extent, level with the gap between Ga and Ma♯.
    const [from, to] = width < 768 ? [lowerSa!.x, upperSa!.x + upperSa!.width] : [upperSa!.y, lowerSa!.y + lowerSa!.height]
    const [start, end] = width < 768 ? [block!.x, block!.x + block!.width] : [block!.y, block!.y + block!.height]
    expect(start).toBeGreaterThanOrEqual(from)
    expect(end).toBeLessThanOrEqual(to)
  })
})

/** The most layout shift a loop of singing may add up to. Google calls under 0.1 good; this screen is read mid-phrase. */
const SHIFT_BUDGET = 0.01

/**
 * Starts adding up the browser's own layout-shift entries, and noting what moved.
 * Time: O(1) to start; O(e) over the run for e entries. Space: O(e).
 */
async function watchShifts(page: Page): Promise<void> {
  await page.evaluate(() => {
    const shifts = { total: 0, moved: [] as string[] }
    Object.assign(window, { __shifts: shifts })
    const nameOf = (node: Node | null | undefined): string => {
      const element = node instanceof Element ? node : node?.parentElement
      return element?.getAttribute('data-part') ?? element?.getAttribute('aria-label') ?? element?.getAttribute('class')?.slice(0, 24) ?? 'something'
    }
    type Shift = PerformanceEntry & { value: number; hadRecentInput: boolean; sources: Array<{ node?: Node | null }> }
    new PerformanceObserver((list) =>
      (list.getEntries() as Shift[])
        .filter((entry) => !entry.hadRecentInput)
        .forEach((entry) => {
          shifts.total += entry.value
          shifts.moved.push(...entry.sources.map((source) => nameOf(source.node)))
        }),
    ).observe({ type: 'layout-shift' })
  })
}

/**
 * The layout shift added up so far, with the names of what moved, once each.
 * Time: O(e) in the entries seen. Space: O(e).
 */
const shifts = (page: Page) =>
  page.evaluate(() => {
    const { total, moved } = (window as unknown as { __shifts: { total: number; moved: string[] } }).__shifts
    return { total: Math.round(total * 10_000) / 10_000, moved: [...new Set(moved)] }
  })

const RAGAS = ['Yaman', 'Todi']

WIDTHS.forEach(({ name, width, height }) => {
  RAGAS.forEach((raga) => {
    test(`stable layout AC1: on ${name}, in ${raga}, a loop of singing shifts the layout by no more than ${SHIFT_BUDGET}`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      await page.goto('./')
      await page.getByRole('tablist', { name: 'Raga' }).getByRole('tab', { name: raga }).click()
      // Choosing the raga and starting are the singer's own acts. Measure what the singing does.
      await startSinging(page)
      await page.waitForTimeout(1_000)
      await watchShifts(page)
      await page.waitForTimeout(LOOP_MS + 1_500)
      const { total, moved } = await shifts(page)
      expect(total, `what moved: ${moved.join(', ')}`).toBeLessThanOrEqual(SHIFT_BUDGET)
    })
  })
})
