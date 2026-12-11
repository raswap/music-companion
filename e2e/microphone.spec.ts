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
  const tape = page.locator('canvas[role="img"]')
  const before = { alert: await alert(page).boundingBox(), tape: await tape.boundingBox() }
  expect(before.alert!.height).toBeGreaterThan(0)

  await listen(page).click()
  await expect(alert(page)).not.toHaveText('')
  expect(await alert(page).boundingBox()).toEqual(before.alert)
  expect(await tape.boundingBox()).toEqual(before.tape)

  await listen(page).click()
  await expect(page.getByRole('button', { name: 'Stop listening' })).toBeVisible()
  await expect(alert(page)).toHaveText('')
})
