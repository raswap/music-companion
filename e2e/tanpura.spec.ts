import { expect, test, type Page } from '@playwright/test'
import { TANPURA_STATE } from '../src/features/tanpura/constants/tanpura.ts'

/** The tanpura, found the way assistive technology finds it (docs/specs/tanpura.md). */
const tanpura = (page: Page, name = 'Tanpura') => page.getByRole('region', { name })
const playButton = (page: Page) => tanpura(page).getByRole('button', { name: 'Play tanpura' })
const stopButton = (page: Page) => tanpura(page).getByRole('button', { name: 'Stop tanpura' })
const status = (page: Page) => tanpura(page).getByRole('status')
const sound = (page: Page) => tanpura(page).locator('summary')
const recording = (page: Page) => tanpura(page).getByRole('combobox', { name: 'Recording' })
const sa = (page: Page) => page.getByRole('region', { name: 'Sa', exact: true }).getByLabel('Note')

/** Holds every recording back until the returned function is called, so the loading state can be seen. */
async function holdRecordings(page: Page): Promise<() => void> {
  let release = () => {}
  const released = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route('**/tanpura/*.mp3', async (route) => {
    await released
    await route.continue()
  })
  return release
}

/**
 * Where the controls under the status line are laid out. They must be in the same place in every state (AC16).
 * Time: O(c) in the controls. Space: O(c).
 */
const places = (page: Page) =>
  tanpura(page)
    .locator('[role="radiogroup"], [data-slot="slider-control"], summary')
    .evaluateAll((controls) => controls.map((control) => `${(control as HTMLElement).offsetLeft},${(control as HTMLElement).offsetTop}`))

/**
 * How each string's line is drawn right now: its animation and how bright it is.
 * Time: O(s) in the strings. Space: O(s).
 */
const strings = (page: Page) =>
  tanpura(page)
    .locator('[data-part="string"] [data-part="line"]')
    .evaluateAll((lines) => lines.map((line) => ({ animation: getComputedStyle(line).animationName, delay: getComputedStyle(line).animationDelay, opacity: getComputedStyle(line).opacity })))

test('AC1, AC5, AC14: one button plays and stops, and the line names the recording and its shift as Sa and the recording change', async ({ page }) => {
  const failed: string[] = []
  page.on('response', (response) => {
    if (response.url().includes('/tanpura/') && response.status() >= 400) failed.push(response.url())
  })
  await page.goto('./')
  await expect(tanpura(page)).toHaveAttribute('data-state', TANPURA_STATE.STOPPED)

  await playButton(page).click()
  await expect(status(page)).toHaveText('Acoustic tanpura (recorded in C#), as recorded')
  await expect(tanpura(page)).toHaveAttribute('data-state', TANPURA_STATE.RECORDING)

  // A female Sa is served by the same recording an octave down, not a large upward shift.
  await sa(page).selectOption('A')
  await expect(status(page)).toHaveText('Acoustic tanpura (recorded in C#), down 4 semitones')

  await sound(page).click()
  await recording(page).selectOption({ label: '8-string tambura (recorded in D#)' })
  await sa(page).selectOption('E')
  await expect(status(page)).toHaveText('8-string tambura (recorded in D#), up 1 semitone')
  await expect(stopButton(page)).toBeVisible()

  await stopButton(page).click()
  await expect(playButton(page)).toBeVisible()
  await expect(status(page)).toHaveText('')
  expect(failed).toEqual([])
})

test('AC2, AC16: the button reads "Loading…" and cannot be pressed until the recording is ready, and nothing moves', async ({ page }) => {
  const release = await holdRecordings(page)
  await page.goto('./')
  const stopped = await places(page)
  await playButton(page).click()

  await expect(tanpura(page)).toHaveAttribute('data-state', TANPURA_STATE.LOADING)
  const loading = tanpura(page).getByRole('button', { name: 'Loading…' })
  await expect(loading).toBeDisabled()
  await expect(loading).toBeFocused()
  expect(await places(page)).toEqual(stopped)

  release()
  await expect(tanpura(page)).toHaveAttribute('data-state', TANPURA_STATE.RECORDING)
  await expect(stopButton(page)).toBeEnabled()
  await expect(stopButton(page)).toBeFocused()
  await expect(status(page)).not.toHaveText('')
  expect(await places(page)).toEqual(stopped)
})

test('AC2, AC5: a Sa chosen while loading is the Sa the drone plays', async ({ page }) => {
  const release = await holdRecordings(page)
  await page.goto('./')
  await playButton(page).click()
  await expect(tanpura(page)).toHaveAttribute('data-state', TANPURA_STATE.LOADING)

  await sa(page).selectOption('A')
  release()

  await expect(status(page)).toHaveText('Acoustic tanpura (recorded in C#), down 4 semitones')
})

test('AC3, AC16: when the recording cannot be loaded the synthesized drone plays and the tanpura says so, and nothing moves', async ({ page }) => {
  await page.route('**/tanpura/*.mp3', (route) => route.abort())
  await page.goto('./')
  const stopped = await places(page)
  await playButton(page).click()

  await expect(tanpura(page)).toHaveAttribute('data-state', TANPURA_STATE.SYNTHESIZED)
  await expect(status(page)).toHaveText('Synthesized drone: the recording could not be loaded.')
  await expect(stopButton(page)).toBeEnabled()
  expect(await places(page)).toEqual(stopped)
})

test('AC4, AC16: when the drone cannot start the tanpura stays stopped and an alert says why, and nothing moves', async ({ page }) => {
  await page.addInitScript(() => {
    class NoAudio {
      constructor() {
        throw new Error('No audio device')
      }
    }
    Object.assign(window, { AudioContext: NoAudio })
  })
  await page.goto('./')
  const stopped = await places(page)
  await playButton(page).click()

  await expect(tanpura(page).getByRole('alert')).toHaveText("The tanpura could not start. Check your device's sound and try again. (No audio device)")
  await expect(tanpura(page)).toHaveAttribute('data-state', TANPURA_STATE.FAILED)
  await expect(playButton(page)).toBeEnabled()
  expect(await places(page)).toEqual(stopped)
})

test('AC6, AC10, AC11: the board shows the four strings, and choosing the first string changes its label at once', async ({ page }) => {
  await page.goto('./')
  const labels = tanpura(page).locator('[data-part="string"] [data-part="label"]')
  await expect(labels).toHaveText(['Pa', 'Sa', 'Sa', 'Sa'])

  const choice = tanpura(page).getByRole('radiogroup', { name: 'First string' })
  await expect(choice.getByRole('radio')).toHaveText(['Pa', 'Ma', 'Ni'])
  await choice.getByRole('radio', { name: 'Ni' }).click()

  await expect(labels).toHaveText(['Ni', 'Sa', 'Sa', 'Sa'])
  await expect(choice.getByRole('radio', { checked: true })).toHaveText(['Ni'])
})

test('AC7, AC8: the strings are plucked in turn while the drone plays, and rest while it does not', async ({ page }) => {
  await page.goto('./')
  expect((await strings(page)).map((string) => string.animation)).toEqual(['none', 'none', 'none', 'none'])

  await playButton(page).click()
  await expect(stopButton(page)).toBeVisible()
  const plucked = await strings(page)
  expect(plucked.map((string) => string.animation)).toEqual(['pluck', 'pluck', 'pluck', 'pluck'])
  // One after another: no two strings start their turn together.
  expect(new Set(plucked.map((string) => string.delay)).size).toBe(4)

  await stopButton(page).click()
  await expect(playButton(page)).toBeVisible()
  expect((await strings(page)).map((string) => string.animation)).toEqual(['none', 'none', 'none', 'none'])
})

test('AC9: with reduced motion nothing on the board moves; it is lit while the drone plays and dim while it does not', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./')
  const dim = await strings(page)

  await playButton(page).click()
  await expect(stopButton(page)).toBeVisible()
  const lit = await strings(page)

  expect(lit.map((string) => string.animation)).toEqual(['none', 'none', 'none', 'none'])
  expect(lit.map((string) => string.opacity)).toEqual(['1', '1', '1', '1'])
  expect(dim.every((string) => Number(string.opacity) < 1)).toBe(true)
})

test('AC12, AC13, AC18: the sliders and the "Sound" section are worked from the keyboard', async ({ page }) => {
  await page.goto('./')
  const volume = tanpura(page).getByRole('slider', { name: 'Volume' })
  await expect(volume).toHaveAttribute('aria-valuetext', '70%')
  await volume.focus()
  await page.keyboard.press('ArrowRight')
  await expect(volume).toHaveAttribute('aria-valuetext', '71%')
  await page.keyboard.press('Home')
  await expect(volume).toHaveAttribute('aria-valuetext', '0%')

  // Closed until the singer opens it.
  await expect(recording(page)).toBeHidden()
  await sound(page).focus()
  await page.keyboard.press('Enter')
  await expect(recording(page)).toBeVisible()
  await expect(recording(page).locator('option').last()).toHaveText('Auto: nearest recording to my Sa')

  const brightness = tanpura(page).getByRole('slider', { name: 'Brightness' })
  await expect(brightness).toHaveAttribute('aria-valuetext', '0 dB')
  await brightness.focus()
  await page.keyboard.press('End')
  await expect(brightness).toHaveAttribute('aria-valuetext', '+6 dB')
  await page.keyboard.press('Home')
  await expect(tanpura(page).locator('[data-slot="slider-value"]')).toHaveText('-18 dB')
})

test('AC15: every setting is still set after a reload', async ({ page }) => {
  await page.goto('./')
  await tanpura(page).getByRole('radio', { name: 'Ma' }).click()
  await tanpura(page).getByRole('slider', { name: 'Volume' }).focus()
  await page.keyboard.press('Home')
  await sound(page).click()
  await recording(page).selectOption({ label: 'Flat tanpura (recorded in E)' })
  await tanpura(page).getByRole('slider', { name: 'Brightness' }).focus()
  await page.keyboard.press('ArrowLeft')

  await page.reload()
  await expect(tanpura(page).getByRole('radio', { checked: true })).toHaveText(['Ma'])
  await expect(tanpura(page).getByRole('slider', { name: 'Volume' })).toHaveAttribute('aria-valuetext', '0%')
  await sound(page).click()
  await expect(recording(page).locator('option:checked')).toHaveText('Flat tanpura (recorded in E)')
  await expect(tanpura(page).getByRole('slider', { name: 'Brightness' })).toHaveAttribute('aria-valuetext', '-1 dB')
})

test('AC17: the tanpura is in Hindi once Hindi is chosen, strings and first string included', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('radio', { name: 'हिन्दी' }).click()
  const hindi = tanpura(page, 'तानपूरा')
  await hindi.getByRole('button', { name: 'तानपूरा बजाएँ' }).click()

  await expect(hindi.getByRole('button', { name: 'तानपूरा रोकें' })).toBeVisible()
  await expect(hindi.getByRole('status')).toHaveText('तानपूरा (C# में रिकॉर्ड), जैसा रिकॉर्ड हुआ')
  await expect(hindi.getByRole('radiogroup', { name: 'पहला तार' })).toBeVisible()
  await expect(hindi.getByRole('slider', { name: 'आवाज़' })).toBeVisible()
  await expect(hindi.locator('summary')).toHaveText('ध्वनि')
  await expect(hindi.locator('[data-part="string"] [data-part="label"]')).toHaveText(['प', 'सा', 'सा', 'सा'])
  await expect(hindi.getByRole('radiogroup', { name: 'पहला तार' }).getByRole('radio')).toHaveText(['प', 'म', 'नि'])
})

test('AC18, AC19: at 390 pixels wide every control is at least 44 pixels tall, the tanpura fits and the page does not scroll sideways', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./')
  await sound(page).click()
  const controls = tanpura(page).locator('[data-slot="button"], [role="radio"], [data-slot="slider-control"], summary, select')
  expect(await controls.count()).toBe(8)
  const heights = await controls.evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().height))
  expect(heights.filter((height) => height < 44)).toEqual([])

  const box = await tanpura(page).boundingBox()
  expect(box!.x).toBeGreaterThanOrEqual(0)
  expect(box!.x + box!.width).toBeLessThanOrEqual(390)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)
})
