import { expect, test, type Page } from '@playwright/test'

/**
 * The screen must hold still while the singer sings (docs/specs/stable-layout.md).
 * These tests watch parts of the page for one full loop of the test singer and
 * collect every box each part is ever seen in. A part that holds still has one.
 */

const LOOP_MS = 17_600

/** What must not move, by the name it is reported under. */
const HELD_STILL = {
  dial: '[aria-label="Sur meter"] svg',
  'line beside the dial': '[aria-label="Sur meter"] [data-part="reading"]',
  'line under the dial': '[aria-label="Sur meter"] [data-part="line"]',
  swara: '[aria-label="Sur meter"] [data-part="swara"]',
  devanagari: '[aria-label="Sur meter"] [data-part="devanagari"]',
  cents: '[aria-label="Sur meter"] [data-part="cents"]',
  pill: '[aria-label="Sur meter"] [data-part="pill"]',
  'listen button': 'button[data-slot="button"]',
  'pitch tape': 'canvas',
}

/** Starts collecting, on every frame, the box of each watched part that is on the page. */
async function watchBoxes(page: Page): Promise<void> {
  await page.evaluate((parts) => {
    const seen: Record<string, Set<string>> = Object.fromEntries(Object.keys(parts).map((name) => [name, new Set<string>()]))
    Object.assign(window, { __boxes: seen })
    const sample = () => {
      Object.entries(parts).forEach(([name, selector]) => {
        const box = document.querySelector(selector)?.getBoundingClientRect()
        if (box) seen[name].add([box.left + window.scrollX, box.top + window.scrollY, box.width, box.height].map(Math.round).join(','))
      })
      requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
  }, HELD_STILL)
}

/** The parts seen in more than one box, with the boxes. Empty when everything held still. */
const moved = (page: Page) =>
  page.evaluate(() =>
    Object.entries((window as unknown as { __boxes: Record<string, Set<string>> }).__boxes)
      .filter(([, boxes]) => boxes.size > 1)
      .map(([name, boxes]) => `${name}: ${[...boxes].join(' | ')}`),
  )

const WIDTHS = [
  { name: 'a phone', width: 390, height: 844 },
  { name: 'a desktop', width: 1280, height: 900 },
]

WIDTHS.forEach(({ name, width, height }) => {
  test(`stable layout AC2 to AC5, AC8: on ${name} the dial, its lines and what is inside it, the listen button and the tape hold still through a loop of singing`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('./')
    await page.getByRole('button', { name: 'Start listening' }).click()
    // The start is the singer's own act, and may move things once. Watch from after it.
    await expect(page.getByRole('button', { name: 'Stop listening' })).toBeVisible()
    await page.waitForTimeout(600)
    await watchBoxes(page)
    await page.waitForTimeout(LOOP_MS + 1_500)
    expect(await moved(page)).toEqual([])
  })
})

test('stable layout AC6: the raga alert is shown in the line under the dial', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'Start listening' }).click()
  const line = page.locator('[aria-label="Sur meter"] [data-part="line"]')
  await expect(line.getByRole('alert')).toBeVisible({ timeout: 30_000 })
})
