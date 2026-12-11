import { expect, test, type Page } from '@playwright/test'
import { VOICE } from '../src/features/sa/constants/sa.ts'

/** The Sa control, found the way assistive technology finds it (docs/specs/sa.md). */
const sa = (page: Page, name = 'Sa') => page.getByRole('region', { name, exact: true })
const note = (page: Page) => sa(page).getByLabel('Note')
const octave = (page: Page) => sa(page).getByRole('radiogroup', { name: 'Octave' })
const line = (page: Page) => sa(page).locator('[data-part="line"]')
const voice = (page: Page) => sa(page).getByRole('button', { name: 'Set Sa from my voice' })
const hint = (page: Page) => sa(page).locator('[data-part="hint"]')
const fineTuning = (page: Page) => sa(page).locator('summary')
const cents = (page: Page) => sa(page).getByRole('slider', { name: 'Cents' })

/** Where the Sa is saved in the browser. */
const KEY = 'music-companion.sa'

/**
 * Where the control's parts are laid out, measured from the control's own corner, so that only movement inside
 * it counts. They must be in the same place whatever is heard (AC10).
 * Time: O(c) in the parts. Space: O(c).
 */
const places = (page: Page) =>
  sa(page).evaluate((region) => {
    const corner = region.getBoundingClientRect()
    const parts = region.querySelectorAll('[data-part="line"], select, [role="radiogroup"], [data-part="voice"], [data-part="hint"], summary')
    return [...parts].map((part) => {
      const box = part.getBoundingClientRect()
      return `${Math.round(box.left - corner.left)},${Math.round(box.top - corner.top)}`
    })
  })

test('AC1, AC2, AC3: the note and the octave are each a choice of one, and the line shows the Sa and its frequency', async ({ page }) => {
  await page.goto('./')
  await expect(note(page).locator('option')).toHaveCount(12)
  await expect(note(page).locator('option').first()).toHaveText('A · Safed 6')
  await expect(note(page).locator('option:checked')).toHaveText('C# · Kali 1')
  await expect(octave(page).getByRole('radio')).toHaveText(['2', '3', '4'])
  await expect(octave(page).getByRole('radio', { checked: true })).toHaveText(['3'])
  await expect(line(page)).toHaveText('C#3 · 138.6 Hz')

  await note(page).selectOption('A')
  await octave(page).getByRole('radio', { name: '2' }).click()

  await expect(line(page)).toHaveText('A2 · 110.0 Hz')
})

test('AC4: a change of Sa takes effect at once while the drone plays', async ({ page }) => {
  await page.goto('./')
  const tanpura = page.getByRole('region', { name: 'Tanpura' })
  await tanpura.getByRole('button', { name: 'Play tanpura' }).click()
  await expect(tanpura.getByRole('status')).toHaveText('Acoustic tanpura (recorded in C#), as recorded')

  await note(page).selectOption('D')

  await expect(tanpura.getByRole('status')).toHaveText('Acoustic tanpura (recorded in C#), up 1 semitone')
  await expect(tanpura.getByRole('button', { name: 'Stop tanpura' })).toBeVisible()
})

test('AC5, AC6, AC10: the voice button waits for a pitch, then sets the Sa to it, and nothing moves', async ({ page }) => {
  await page.goto('./')
  await expect(sa(page)).toHaveAttribute('data-voice', VOICE.SILENT)
  await expect(voice(page)).toBeDisabled()
  await expect(hint(page)).toHaveText('Start listening and sing your Sa.')
  const silent = await places(page)

  await page.getByRole('button', { name: 'Start listening' }).click()
  await expect(sa(page)).toHaveAttribute('data-voice', VOICE.IN_RANGE, { timeout: 20_000 })
  await voice(page).click()

  // The Sa is now a note, an octave and a fine tuning read from the voice, and every part of the control agrees.
  await expect(line(page)).toHaveText(/^[A-G]#?[234]( [+-]\d+¢)? · \d+\.\d Hz$/)
  const written = (await line(page).textContent())!
  const [, heardNote, heardOctave, heardCents = '0¢'] = written.match(/^([A-G]#?)([234])(?: ([+-]\d+¢))? ·/)!
  await expect(note(page)).toHaveValue(heardNote)
  await expect(octave(page).getByRole('radio', { checked: true })).toHaveText([heardOctave])
  expect(await places(page)).toEqual(silent)
  await fineTuning(page).click()
  await expect(cents(page)).toHaveAttribute('aria-valuetext', heardCents)
})

test('AC7, AC12: "Fine tuning" is closed until opened, and its slider is worked from the keyboard', async ({ page }) => {
  await page.goto('./')
  await expect(cents(page)).toBeHidden()
  await fineTuning(page).focus()
  await page.keyboard.press('Enter')
  await expect(cents(page)).toHaveAttribute('aria-valuetext', '0¢')

  await cents(page).focus()
  await page.keyboard.press('ArrowRight')
  await expect(cents(page)).toHaveAttribute('aria-valuetext', '+1¢')
  await expect(line(page)).toHaveText('C#3 +1¢ · 138.7 Hz')
  await page.keyboard.press('Home')
  await expect(cents(page)).toHaveAttribute('aria-valuetext', '-50¢')
  await page.keyboard.press('End')
  await expect(sa(page).locator('[data-slot="slider-value"]')).toHaveText('+50¢')
})

test('AC8: the Sa is still set after a reload: note, octave and fine tuning', async ({ page }) => {
  await page.goto('./')
  await note(page).selectOption('A')
  await octave(page).getByRole('radio', { name: '2' }).click()
  await fineTuning(page).click()
  await cents(page).focus()
  await page.keyboard.press('PageUp')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight')
  await expect(line(page)).toHaveText('A2 +12¢ · 110.8 Hz')

  await page.reload()

  await expect(note(page)).toHaveValue('A')
  await expect(octave(page).getByRole('radio', { checked: true })).toHaveText(['2'])
  await expect(line(page)).toHaveText('A2 +12¢ · 110.8 Hz')
  await fineTuning(page).click()
  await expect(cents(page)).toHaveAttribute('aria-valuetext', '+12¢')
})

const UNUSABLE = [
  { name: 'text that cannot be read', value: 'C#3' },
  { name: 'a note the control does not offer', value: JSON.stringify({ note: 'H', octave: 3, fineCents: 0 }) },
  { name: 'an octave the control does not offer', value: JSON.stringify({ note: 'A', octave: 7, fineCents: 0 }) },
]

UNUSABLE.forEach(({ name, value }) => {
  test(`AC9: a saved Sa that is ${name} is ignored: the Sa is C#3`, async ({ page }) => {
    await page.addInitScript(([key, text]) => localStorage.setItem(key, text), [KEY, value])
    await page.goto('./')
    await expect(note(page)).toHaveValue('C#')
    await expect(octave(page).getByRole('radio', { checked: true })).toHaveText(['3'])
    await expect(line(page)).toHaveText('C#3 · 138.6 Hz')
  })
})

test('AC11: the control is in Hindi once Hindi is chosen; note letters and figures stay as they are', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('radio', { name: 'हिन्दी' }).click()
  const hindi = sa(page, 'सा')

  await expect(hindi.getByLabel('पट्टी').locator('option:checked')).toHaveText('C# · काली 1')
  await expect(hindi.getByRole('radiogroup', { name: 'सप्तक' })).toBeVisible()
  await expect(hindi.getByRole('button', { name: 'गाकर सा चुनें' })).toBeDisabled()
  await expect(hindi.locator('[data-part="hint"]')).toHaveText('सुनना शुरू करें और अपना सा गाएँ।')
  await expect(hindi.locator('summary')).toHaveText('बारीक मिलान')
  await expect(hindi.locator('[data-part="line"]')).toHaveText('C#3 · 138.6 Hz')
})

test('AC12, AC13: at 390 pixels wide every control is at least 44 pixels tall, the control fits and the page does not scroll sideways', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./')
  await fineTuning(page).click()
  const controls = sa(page).locator('[data-slot="button"], [role="radio"], [data-slot="slider-control"], summary, select')
  expect(await controls.count()).toBe(7)
  const heights = await controls.evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().height))
  expect(heights.filter((height) => height < 44)).toEqual([])

  const box = await sa(page).boundingBox()
  expect(box!.x).toBeGreaterThanOrEqual(0)
  expect(box!.x + box!.width).toBeLessThanOrEqual(390)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)
})
