import { expect, test } from '@playwright/test'
import { LANGUAGE } from '../src/constants/language.ts'

/** Where the chosen language is saved. */
const KEY = 'music-companion.language'
const root = 'html'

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
