import { expect, test, type Page } from '@playwright/test'
import { TANPURA_STATE } from '../src/features/tanpura/constants/tanpura.ts'

/** The tanpura, found the way assistive technology finds it (docs/specs/tanpura.md). */
const tanpura = (page: Page) => page.getByRole('region', { name: 'Tanpura' })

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

test('AC2: the button reads "Loading…" and cannot be pressed until the recording is ready', async ({ page }) => {
  const release = await holdRecordings(page)
  await page.goto('./')
  await expect(tanpura(page)).toHaveAttribute('data-state', TANPURA_STATE.STOPPED)

  await tanpura(page).getByRole('button', { name: 'Play' }).click()

  await expect(tanpura(page)).toHaveAttribute('data-state', TANPURA_STATE.LOADING)
  await expect(tanpura(page).getByRole('button', { name: 'Loading…' })).toBeDisabled()

  release()
  await expect(tanpura(page)).toHaveAttribute('data-state', TANPURA_STATE.RECORDING)
  await expect(tanpura(page).getByRole('button', { name: 'Stop' })).toBeEnabled()
})

test('AC2, AC5: a Sa chosen while loading is the Sa the drone plays', async ({ page }) => {
  const release = await holdRecordings(page)
  await page.goto('./')
  await tanpura(page).getByRole('button', { name: 'Play' }).click()
  await expect(tanpura(page)).toHaveAttribute('data-state', TANPURA_STATE.LOADING)

  await page.locator('.panel select').first().selectOption('A')
  release()

  await expect(tanpura(page).locator('.hint')).toHaveText('Acoustic tanpura (recorded in C#), down 4 semitones')
})

test('AC3: when the recording cannot be loaded the synthesized drone plays', async ({ page }) => {
  await page.route('**/tanpura/*.mp3', (route) => route.abort())
  await page.goto('./')

  await tanpura(page).getByRole('button', { name: 'Play' }).click()

  await expect(tanpura(page)).toHaveAttribute('data-state', TANPURA_STATE.SYNTHESIZED)
  await expect(tanpura(page).getByRole('button', { name: 'Stop' })).toBeEnabled()
})
