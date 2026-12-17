import { expect, test, type Page } from '@playwright/test'

/** Where the practice page's regions sit, at every width (docs/specs/practice-layout.md). */

test('AC9: the page has a main landmark, a banner for its header and content information for the privacy line', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByRole('main')).toHaveCount(1)
  await expect(page.getByRole('banner').getByRole('heading', { level: 1 })).toHaveText('Music Companion')
  await expect(page.getByRole('banner').getByRole('radiogroup', { name: 'Language' })).toBeVisible()
  await expect(page.getByRole('contentinfo')).toHaveText('Audio stays on your device. Nothing is recorded or uploaded.')
  await expect(page.getByRole('main').getByRole('button', { name: 'Start listening' })).toBeVisible()
})

/** The regions of the page, by marks that are the same in every language. */
const REGIONS = {
  raga: '[data-slot="tabs"]',
  ladder: '[role="list"]:has(> [data-part="strip"])',
  dial: '[role="group"][data-state]:has(svg)',
  listen: 'main button[data-slot="button"]',
  alert: '[data-part="listen-alert"]',
  microphone: '[data-part="mic-settings"]',
  tape: 'canvas[role="img"]',
  sa: '[data-voice]',
  tanpura: '[role="region"][data-state]',
  footer: 'footer',
} as const
type Region = keyof typeof REGIONS
type Box = { left: number; top: number; right: number; bottom: number; width: number }

/**
 * Where each region sits on the page, not on the screen.
 * Time: O(r) in the regions. Space: O(r).
 */
const boxes = (page: Page): Promise<Record<Region, Box>> =>
  page.evaluate((regions) => {
    const box = (selector: string) => {
      const rect = document.querySelector(selector)?.getBoundingClientRect()
      if (!rect) throw new Error(`${selector} is not on the page`)
      return { left: rect.left, top: rect.top + scrollY, right: rect.right, bottom: rect.bottom + scrollY, width: rect.width }
    }
    return Object.fromEntries(Object.entries(regions).map(([name, selector]) => [name, box(selector)])) as Record<Region, Box>
  }, REGIONS)

/** Whether each region in the list starts below the one before it. Time: O(r) in the regions. Space: O(r). */
const inOrderDownTheColumn = (at: Record<Region, Box>, order: Region[]) =>
  order.slice(1).every((region, index) => at[region].top >= at[order[index]].bottom - 1)

const sidewaysScroll = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

test('AC1, AC2: from lg the page is three columns: the ladder, the dial with its controls, and the raga card, tape, Sa and tanpura', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('./')
  const at = await boxes(page)

  expect(at.ladder.right).toBeLessThanOrEqual(at.dial.left)
  expect(at.dial.right).toBeLessThanOrEqual(at.raga.left)
  expect(inOrderDownTheColumn(at, ['dial', 'listen', 'alert', 'microphone'])).toBe(true)
  expect(inOrderDownTheColumn(at, ['raga', 'tape', 'sa', 'tanpura'])).toBe(true)
  // The centre column's parts stay in it, and the right column's in it.
  ;(['listen', 'alert', 'microphone'] as const).forEach((region) => expect(at[region].right).toBeLessThanOrEqual(at.raga.left))
  ;(['tape', 'sa', 'tanpura'] as const).forEach((region) => expect(at[region].left).toBeGreaterThanOrEqual(at.dial.right))
  // The three columns start at the same height.
  expect(Math.abs(at.ladder.top - at.raga.top)).toBeLessThanOrEqual(1)
  expect(Math.abs(at.dial.top - at.raga.top)).toBeLessThanOrEqual(1)
})

;[
  { language: 'English', choose: 'English' },
  { language: 'Hindi', choose: 'हिन्दी' },
].forEach(({ language, choose }) => {
  test(`AC3: at 1280 by 800, in ${language}, the ladder, the dial, the listen button and the tape are seen without scrolling`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('./')
    await page.getByRole('radio', { name: choose }).click()
    await page.evaluate(() => window.scrollTo(0, 0))
    const at = await boxes(page)
    ;(['ladder', 'dial', 'listen', 'tape'] as const).forEach((region) => expect(at[region].bottom, region).toBeLessThanOrEqual(800))
  })
})

test('AC4: on a screen wider than the page, the page keeps its width and is centred', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 900 })
  await page.goto('./')
  const main = await page.getByRole('main').boundingBox()
  const pageWidth = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--container-page')) * 16)
  expect(main?.width ?? 0).toBeLessThanOrEqual(pageWidth)
  expect(Math.abs((main?.x ?? 0) - (1600 - (main?.x ?? 0) - (main?.width ?? 0)))).toBeLessThanOrEqual(1)
})

;[390, 768].forEach((width) => {
  test(`AC5, AC7: at ${width} pixels the page is one column in the agreed order, with the privacy line at the foot`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('./')
    const at = await boxes(page)
    expect(inOrderDownTheColumn(at, ['raga', 'ladder', 'dial', 'listen', 'alert', 'microphone', 'tape', 'sa', 'tanpura', 'footer'])).toBe(
      width < 768,
    )
    if (width >= 768) {
      // From md the ladder stands beside the dial.
      expect(at.ladder.right).toBeLessThanOrEqual(at.dial.left)
      expect(inOrderDownTheColumn(at, ['raga', 'dial', 'listen', 'alert', 'microphone', 'tape', 'sa', 'tanpura', 'footer'])).toBe(true)
    }
  })
})

test('AC6: on a phone the listen button fills the row beside the input level', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./')
  const at = await boxes(page)
  const level = await page.locator('[data-part="level"]').boundingBox()
  expect(at.listen.left).toBeLessThanOrEqual(at.raga.left + 1)
  expect((level?.x ?? 0) - at.listen.right).toBeLessThanOrEqual(24)
})

test('AC7: on a wide screen the privacy line is under all three columns', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('./')
  const at = await boxes(page)
  const lowest = Math.max(...(['ladder', 'microphone', 'tanpura'] as const).map((region) => at[region].bottom))
  expect(at.footer.top).toBeGreaterThanOrEqual(lowest)
})

;[390, 1280].forEach((width) => {
  test(`AC8: at ${width} pixels, keyboard focus goes language, raga, listen, microphone settings, Sa, tanpura`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('./')
    // The Sa control and the tanpura have buttons of their own, so they are asked first: the listen button is the one left.
    const parts = { language: 'header', raga: REGIONS.raga, sa: REGIONS.sa, tanpura: REGIONS.tanpura, microphone: REGIONS.microphone, listen: REGIONS.listen }
    /** The part holding focus after each of n presses of Tab. Time: O(n · p) for p parts. Space: O(n). */
    const visits = await Array.from({ length: 30 }).reduce<Promise<string[]>>(async (sofar) => {
      const seen = await sofar
      await page.keyboard.press('Tab')
      const where = await page.evaluate(
        (known) => Object.entries(known).find(([, selector]) => document.activeElement?.closest(selector) || document.activeElement?.matches(selector))?.[0] ?? '',
        parts,
      )
      return where && where !== seen.at(-1) ? [...seen, where] : seen
    }, Promise.resolve([]))
    // One lap: up to focus coming round to the language switch again.
    const lap = visits.indexOf('language', 1)
    expect(lap === -1 ? visits : visits.slice(0, lap)).toEqual(['language', 'raga', 'listen', 'microphone', 'sa', 'tanpura'])
  })
})

;[390, 768, 1024, 1280].forEach((width) => {
  test(`AC10: at ${width} pixels the page does not scroll sideways, in English and Hindi, in Yaman and Todi`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('./')
    expect(await sidewaysScroll(page)).toBe(0)
    await page.getByRole('tab', { name: 'Todi' }).click()
    expect(await sidewaysScroll(page)).toBe(0)
    await page.getByRole('radio', { name: 'हिन्दी' }).click()
    expect(await sidewaysScroll(page)).toBe(0)
    await page.getByRole('tab', { name: 'यमन' }).click()
    expect(await sidewaysScroll(page)).toBe(0)
  })
})

/**
 * The middle of each of the parts that are centred, across the page, and the space either side of the dial.
 * Time: O(b) in the page's buttons, to find the listen button. Space: O(b).
 */
const middles = (page: Page) =>
  page.evaluate(() => {
    const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect()
    const centre = (rect: DOMRect) => rect.left + rect.width / 2
    const dial = box('[role="group"][data-state] svg')
    const listen = [...document.querySelectorAll('main button')].find((button) => button.textContent === 'Start listening')!.getBoundingClientRect()
    const level = box('[data-part="level"]')
    return {
      // The ladder ends at its rail, the strip kept for a varjit block.
      gapBefore: dial.left - box('[data-part="strip"]').right,
      gapAfter: box('[data-slot="tabs"]').left - dial.right,
      dial: centre(dial),
      listen: centre(listen),
      level: centre(level),
      levelBelowListen: level.top >= listen.bottom,
    }
  })

;[1024, 1280, 1600].forEach((width) => {
  test(`AC2: at ${width} pixels the dial is centred between the ladder with its rail and the raga card`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('./')
    const at = await middles(page)
    expect(Math.abs(at.gapBefore - at.gapAfter)).toBeLessThanOrEqual(1)
    // The rail is drawn, so the space beside the swaras reads as part of the ladder.
    const rail = await page.locator('[data-part="strip"]').evaluate((strip) => getComputedStyle(strip).backgroundColor)
    expect(rail).not.toBe('rgba(0, 0, 0, 0)')
  })
})

;[768, 1024, 1280].forEach((width) => {
  test(`AC6: at ${width} pixels the listen button is centred under the dial, with the input level centred under it`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('./')
    const at = await middles(page)
    expect(Math.abs(at.listen - at.dial)).toBeLessThanOrEqual(1)
    expect(Math.abs(at.level - at.dial)).toBeLessThanOrEqual(1)
    expect(at.levelBelowListen).toBe(true)
  })
})
