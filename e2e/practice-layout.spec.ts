import { expect, test } from '@playwright/test'

/** Where the practice page's regions sit, at every width (docs/specs/practice-layout.md). */

test('AC9: the page has a main landmark, a banner for its header and content information for the privacy line', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByRole('main')).toHaveCount(1)
  await expect(page.getByRole('banner').getByRole('heading', { level: 1 })).toHaveText('Music Companion')
  await expect(page.getByRole('banner').getByRole('radiogroup', { name: 'Language' })).toBeVisible()
  await expect(page.getByRole('contentinfo')).toHaveText('Audio stays on your device. Nothing is recorded or uploaded.')
  await expect(page.getByRole('main').getByRole('button', { name: 'Start listening' })).toBeVisible()
})
