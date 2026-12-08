import { expect, test, type Page } from '@playwright/test'
import { LANGUAGE } from '../src/constants/language.ts'

/** Where the chosen language is saved. */
const KEY = 'music-companion.language'
const root = 'html'

/** Every request the page makes from the moment a language is chosen until its text is shown. */
async function requestsWhileSwitching(page: Page, language: string, listenButton: string): Promise<string[]> {
  await page.goto('./')
  await page.waitForLoadState('networkidle')
  const requests: string[] = []
  page.on('request', (request) => requests.push(request.url()))
  await page.getByRole('radio', { name: language }).click()
  await expect(page.getByRole('button', { name: listenButton })).toBeVisible()
  await page.waitForLoadState('networkidle')
  return requests
}

test('AC2, AC5: an English browser gets the page in English', async ({ page }) => {
  await page.goto('./')
  await expect(page.locator(root)).toHaveAttribute('lang', 'en')
  await expect(page.getByRole('button', { name: 'Start listening' })).toBeVisible()
  await expect(page.getByText('Audio stays on your device. Nothing is recorded or uploaded.')).toBeVisible()
})

test.describe('in a browser that prefers Hindi', () => {
  test.use({ locale: 'hi-IN' })

  test('AC2, AC5, AC6: a first visit is in Hindi', async ({ page }) => {
    await page.goto('./')
    await expect(page.locator(root)).toHaveAttribute('lang', 'hi')
    await expect(page.getByRole('button', { name: 'सुनना शुरू करें' })).toBeVisible()
    await expect(page.getByText('आवाज़ आपके डिवाइस पर ही रहती है। कुछ भी रिकॉर्ड या अपलोड नहीं होता।')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Music Companion' })).toBeVisible()
  })

  test('AC6: the listen button changes its Hindi text when listening starts', async ({ page }) => {
    await page.goto('./')
    await page.getByRole('button', { name: 'सुनना शुरू करें' }).click()
    await expect(page.getByRole('button', { name: 'सुनना बंद करें' })).toBeVisible()
  })

  test('AC4: a saved choice of English wins over the browser', async ({ page }) => {
    await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [KEY, LANGUAGE.ENGLISH])
    await page.goto('./')
    await expect(page.locator(root)).toHaveAttribute('lang', 'en')
    await expect(page.getByRole('button', { name: 'Start listening' })).toBeVisible()
  })

  test('AC17: switching to English makes no network request', async ({ page }) => {
    expect(await requestsWhileSwitching(page, 'English', 'Start listening')).toEqual([])
  })

  test('a saved value that is not a language is ignored', async ({ page }) => {
    await page.addInitScript(([key]) => localStorage.setItem(key, 'fr'), [KEY])
    await page.goto('./')
    await expect(page.locator(root)).toHaveAttribute('lang', 'hi')
  })
})

test('AC4: a saved choice of Hindi wins over an English browser', async ({ page }) => {
  await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [KEY, LANGUAGE.HINDI])
  await page.goto('./')
  await expect(page.locator(root)).toHaveAttribute('lang', 'hi')
  await expect(page.getByRole('button', { name: 'सुनना शुरू करें' })).toBeVisible()
})

test.describe('the language switch', () => {
  test('AC3, AC5, AC11: changes the text at once, with no reload, while listening and the tanpura carry on', async ({ page }) => {
    await page.goto('./')
    await page.evaluate(() => Object.assign(window, { __sameDocument: true }))
    await expect(page.getByRole('radio', { name: 'English' })).toBeChecked()
    await expect(page.getByRole('radio', { name: 'हिन्दी' })).toHaveAttribute('lang', 'hi')
    await page.getByRole('button', { name: 'Start listening' }).click()
    await page.getByRole('button', { name: 'Play' }).click()
    await expect(page.getByRole('button', { name: 'Stop', exact: true })).toBeVisible()

    await page.getByRole('radio', { name: 'हिन्दी' }).click()

    await expect(page.locator(root)).toHaveAttribute('lang', 'hi')
    await expect(page.getByRole('radiogroup', { name: 'भाषा' })).toBeVisible()
    await expect(page.getByRole('radio', { name: 'हिन्दी' })).toBeChecked()
    // Still listening, now said in Hindi; the tanpura (not yet translated) still offers "Stop".
    await expect(page.getByRole('button', { name: 'सुनना बंद करें' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Stop', exact: true })).toBeVisible()
    expect(await page.evaluate(() => '__sameDocument' in window)).toBe(true)
  })

  test('AC4: the choice is still made after a reload', async ({ page }) => {
    await page.goto('./')
    await page.getByRole('radio', { name: 'हिन्दी' }).click()
    await page.reload()
    await expect(page.locator(root)).toHaveAttribute('lang', 'hi')
    await expect(page.getByRole('radio', { name: 'हिन्दी' })).toBeChecked()
    await expect(page.getByRole('button', { name: 'सुनना शुरू करें' })).toBeVisible()
  })

  test('AC17: switching makes no network request', async ({ page }) => {
    expect(await requestsWhileSwitching(page, 'हिन्दी', 'सुनना शुरू करें')).toEqual([])
  })

  test('AC16: in Hindi the page fits a screen 390 pixels wide and no button is cut off', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('./')
    await page.getByRole('radio', { name: 'हिन्दी' }).click()
    await page.getByRole('button', { name: 'सुनना शुरू करें' }).click()
    await expect(page.getByRole('button', { name: 'सुनना बंद करें' })).toBeVisible()
    const overflow = await page.evaluate(() => ({
      page: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      cut: [...document.querySelectorAll('button, [role="radio"]')]
        .filter((control) => control.scrollWidth > control.clientWidth)
        .map((control) => control.textContent),
    }))
    expect(overflow).toEqual({ page: 0, cut: [] })
  })
})

test('sur meter AC19: speaks Hindi once Hindi is chosen, while listening', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('radio', { name: 'हिन्दी' }).click()
  const meter = page.getByRole('group', { name: 'सुर मीटर' })
  await expect(meter.getByRole('status')).toHaveText('रुका हुआ')
  await page.getByRole('button', { name: 'सुनना शुरू करें' }).click()
  await expect(meter.locator('[data-part="pill"]').filter({ hasText: 'सुर में' })).toBeVisible({ timeout: 20_000 })
})

test('raga card AC13: the tabs are named in Hindi once Hindi is chosen', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('radio', { name: 'हिन्दी' }).click()
  await expect(page.getByRole('tablist', { name: 'राग' }).getByRole('tab')).toHaveText(['यमन', 'तोड़ी'])
})

test('raga alert AC13: says in Hindi which swara is varjit and what to sing in its place', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('radio', { name: 'हिन्दी' }).click()
  await page.getByRole('button', { name: 'सुनना शुरू करें' }).click()
  await expect(page.getByRole('alert').filter({ hasText: 'यमन में म वर्जित है। तीव्र म लगाइए।' })).toBeVisible({ timeout: 30_000 })
})
