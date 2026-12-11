import { expect, test, type Page } from '@playwright/test'

/** The Sa control, found the way assistive technology finds it (docs/specs/sa.md). */
const sa = (page: Page) => page.getByRole('region', { name: 'Sa', exact: true })
const note = (page: Page) => sa(page).getByLabel('Note')
const octave = (page: Page) => sa(page).getByLabel('Octave')
const fine = (page: Page) => sa(page).getByRole('slider')

/** Where the Sa is saved in the browser. */
const KEY = 'music-companion.sa'

test('AC8: the Sa is still set after a reload: note, octave and fine tuning', async ({ page }) => {
  await page.goto('./')
  await note(page).selectOption('A')
  await octave(page).selectOption('2')
  await fine(page).fill('12')
  await expect(sa(page).getByText('A2 +12¢ · 110.8 Hz')).toBeVisible()

  await page.reload()

  await expect(note(page)).toHaveValue('A')
  await expect(octave(page)).toHaveValue('2')
  await expect(fine(page)).toHaveValue('12')
  await expect(sa(page).getByText('A2 +12¢ · 110.8 Hz')).toBeVisible()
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
    await expect(octave(page)).toHaveValue('3')
    await expect(sa(page).getByText('C#3 · 138.6 Hz')).toBeVisible()
  })
})
