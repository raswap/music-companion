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

const WIDTHS = [
  { name: 'a phone', width: 390, height: 844 },
  { name: 'a desktop', width: 1280, height: 900 },
]

WIDTHS.forEach(({ name, width, height }) => {
  test(`AC10: on ${name} the raga card is the same size in both languages and the page does not scroll sideways`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('./')
    const inEnglish = await ragaCard(page).boundingBox()
    await hindi(page).click()
    await expect(steps(page, 'aroha').first()).toHaveText('नि')

    expect(await ragaCard(page).boundingBox()).toEqual(inEnglish)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)
  })
})
