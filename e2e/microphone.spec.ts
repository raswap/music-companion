import { expect, test, type Page } from '@playwright/test'
import { MIC_PROBLEM } from '../src/constants/mic-problem.ts'

/** What the app says when it cannot listen (docs/specs/microphone.md). */
const alert = (page: Page) => page.locator('[data-part="listen-alert"]')
const listen = (page: Page) => page.getByRole('button', { name: 'Start listening' })

/** Makes the browser refuse the microphone with the named error: every time, or only the first. */
async function refuse(page: Page, name: string, message = '', once = false): Promise<void> {
  await page.addInitScript(
    ([errorName, errorMessage, onlyOnce]) => {
      const real = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
      let refused = false
      navigator.mediaDevices.getUserMedia = (constraints) => {
        if (onlyOnce && refused) return real(constraints)
        refused = true
        return Promise.reject(new DOMException(errorMessage as string, errorName as string))
      }
    },
    [name, message, once],
  )
}

/**
 * Where on the page, not on the screen, a part sits, and how big it is: clicking scrolls the screen, which moves nothing on the page.
 * Time: O(1), four numbers. Space: O(1).
 */
const placeOf = (page: Page, selector: string) =>
  page.locator(selector).evaluate((part) => {
    const box = part.getBoundingClientRect()
    return [box.left + window.scrollX, box.top + window.scrollY, box.width, box.height].map(Math.round)
  })

const level = (page: Page) => page.locator('[data-part="level"]')
const meter = (page: Page, name = 'Microphone input level') => page.getByRole('meter', { name })

test('AC3 to AC6: the level meter keeps its place while hidden, then shows that sound is arriving', async ({ page }) => {
  await page.goto('./')
  // Hidden, and so not offered to assistive technology, but taking its room beside the listen button.
  await expect(level(page)).toBeHidden()
  const before = await placeOf(page, '[data-part="level"]')
  expect(before[2]).toBeGreaterThan(0)

  await listen(page).click()

  await expect(meter(page)).toBeVisible()
  await expect(level(page)).toHaveAttribute('data-quiet', 'false', { timeout: 20_000 })
  await expect(level(page).locator('[data-part="word"]')).toHaveText('Mic level')
  expect(Number(await meter(page).getAttribute('aria-valuenow'))).toBeGreaterThan(0)
  expect(await placeOf(page, '[data-part="level"]')).toEqual(before)
  // It is not announced: the value changes many times a second.
  expect(await level(page).evaluate((part) => part.closest('[aria-live], [role="status"], [role="alert"]'))).toBeNull()
})

test('AC4, AC15: the meter and its word are in Hindi once Hindi is chosen', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('radio', { name: 'हिन्दी' }).click()
  await page.getByRole('button', { name: 'सुनना शुरू करें' }).click()

  await expect(meter(page, 'माइक्रोफ़ोन इनपुट स्तर')).toBeVisible()
  await expect(level(page)).toHaveAttribute('data-quiet', 'false', { timeout: 20_000 })
  await expect(level(page).locator('[data-part="word"]')).toHaveText('माइक का स्तर')
})

const CAUSES = [
  { name: 'NotAllowedError', problem: MIC_PROBLEM.BLOCKED, says: "Microphone access is blocked. Allow the microphone for this site in the browser's address bar, then try again." },
  { name: 'NotFoundError', problem: MIC_PROBLEM.NOT_FOUND, says: 'No microphone was found. Check that one is connected and chosen as the input device.' },
  { name: 'NotReadableError', problem: MIC_PROBLEM.IN_USE, says: 'The microphone is in use by another app or could not be opened. Close other apps using it and try again.' },
]

CAUSES.forEach(({ name, problem, says }) => {
  test(`AC1: when the browser refuses with ${name} the alert under the listen button says what to do`, async ({ page }) => {
    await refuse(page, name)
    await page.goto('./')
    await expect(alert(page)).toHaveText('')

    await listen(page).click()

    await expect(alert(page)).toHaveText(says)
    await expect(alert(page)).toHaveAttribute('data-problem', problem)
    await expect(alert(page)).toHaveRole('alert')
    await expect(listen(page)).toBeVisible()
  })
})

test('AC1: a cause the app does not recognise is given in the browser\'s own words', async ({ page }) => {
  await refuse(page, 'AbortError', 'Starting the device failed')
  await page.goto('./')
  await listen(page).click()

  await expect(alert(page)).toHaveText('The microphone could not be opened. (Starting the device failed)')
  await expect(alert(page)).toHaveAttribute('data-problem', MIC_PROBLEM.OTHER)
})

test('AC1, AC15: the alert is in Hindi once Hindi is chosen', async ({ page }) => {
  await refuse(page, 'NotAllowedError')
  await page.goto('./')
  await page.getByRole('radio', { name: 'हिन्दी' }).click()
  await page.getByRole('button', { name: 'सुनना शुरू करें' }).click()

  await expect(alert(page)).toHaveText('माइक्रोफ़ोन की अनुमति नहीं है। ब्राउज़र की एड्रेस बार में इस साइट के लिए माइक्रोफ़ोन की अनुमति दें, फिर दोबारा कोशिश करें।')
})

test('AC2: the alert has its place before there is one, shows without moving the tape, and clears when listening starts', async ({ page }) => {
  await refuse(page, 'NotReadableError', '', true)
  await page.goto('./')
  const before = { alert: await placeOf(page, '[data-part="listen-alert"]'), tape: await placeOf(page, 'canvas[role="img"]') }
  expect(before.alert[3]).toBeGreaterThan(0)

  await listen(page).click()
  await expect(alert(page)).not.toHaveText('')
  expect(await placeOf(page, '[data-part="listen-alert"]')).toEqual(before.alert)
  expect(await placeOf(page, 'canvas[role="img"]')).toEqual(before.tape)

  await listen(page).click()
  await expect(page.getByRole('button', { name: 'Stop listening' })).toBeVisible()
  await expect(alert(page)).toHaveText('')
})

test('AC10: with a saved device that is no longer plugged in, listening starts on the browser default', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('music-companion.micDeviceId', 'unplugged-device'))
  await page.goto('./')
  await listen(page).click()

  await expect(page.getByRole('button', { name: 'Stop listening' })).toBeVisible()
  await expect(level(page)).toHaveAttribute('data-quiet', 'false', { timeout: 20_000 })
  await expect(alert(page)).toHaveText('')
})
