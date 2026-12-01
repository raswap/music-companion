import { expect, test, type Page } from '@playwright/test'

/**
 * End-to-end tests against the production build. Chromium's microphone is a
 * looping recording of a synthetic singer (see e2e/singer.ts): the Yaman
 * aroha, then a held shuddh Ma. Because the loop may be at any point when a
 * test starts listening, assertions are about which states are seen within
 * one loop, not their order.
 */

const LOOP_MS = 17_600

/** Fail the test on any console error or uncaught exception. */
function trackErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`)
  })
  return errors
}

/** Record every (swara label, intonation class) pair and alert text the UI shows. */
async function recordStates(page: Page): Promise<void> {
  await page.evaluate(() => {
    const w = window as unknown as { __states: Set<string>; __alerts: Set<string> }
    w.__states = new Set()
    w.__alerts = new Set()
    setInterval(() => {
      const name = document.querySelector('.swara-name')?.textContent?.trim() ?? ''
      const cls = document.querySelector('.swara-display')?.className.replace('swara-display', '').trim() ?? ''
      if (name && name !== '·') w.__states.add(`${name}|${cls}`)
      const alert = document.querySelector('.raga-alert.warn')?.textContent?.trim()
      if (alert) w.__alerts.add(alert)
    }, 40)
  })
}
const states = (page: Page) => page.evaluate(() => [...(window as unknown as { __states: Set<string> }).__states])
const alerts = (page: Page) => page.evaluate(() => [...(window as unknown as { __alerts: Set<string> }).__alerts])

test('loads cleanly and shows the practice screen', async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto('./')
  await expect(page).toHaveTitle('Music Companion')
  await expect(page.getByRole('heading', { name: 'Music Companion' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Start listening' })).toBeVisible()
  await expect(page.locator('#raga')).toHaveValue('yaman')
  await expect(page.locator('canvas.pitch-tape')).toBeVisible()
  expect(errors).toEqual([])
})

test('Yaman: every swara of the aroha is heard in tune and shuddh Ma is flagged', async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto('./')
  await page.getByRole('button', { name: 'Start listening' }).click()
  await expect(page.getByRole('button', { name: 'Stop listening' })).toBeVisible()
  await expect(page.locator('.input-level')).toBeVisible()
  await recordStates(page)

  const expected = ['Sa', 'Re', 'Ga', 'Ma♯', 'Pa', 'Dha', 'Ni'].map((s) => `${s}|in-tune`)
  await expect
    .poll(() => states(page), { timeout: LOOP_MS + 12_000, intervals: [500] })
    .toEqual(expect.arrayContaining([...expected, 'Ma|out-of-raga']))
  await expect
    .poll(() => alerts(page), { timeout: LOOP_MS + 12_000, intervals: [500] })
    .toEqual(expect.arrayContaining([expect.stringContaining('Shuddh Ma is varjit in Yaman')]))

  // Nothing in the aroha may be reported as out of raga except shuddh Ma.
  const outOfRaga = (await states(page)).filter((s) => s.endsWith('|out-of-raga'))
  expect(outOfRaga).toEqual(['Ma|out-of-raga'])
  expect(errors).toEqual([])
})

test('Todi: shuddh Re, Ga and Dha are flagged, tivra Ma and Ni are accepted', async ({ page }) => {
  await page.goto('./')
  await page.selectOption('#raga', 'todi')
  await expect(page.locator('.raga-alert')).toContainText('Todi')
  await page.getByRole('button', { name: 'Start listening' }).click()
  await recordStates(page)

  await expect
    .poll(() => states(page), { timeout: LOOP_MS + 12_000, intervals: [500] })
    .toEqual(
      expect.arrayContaining([
        'Sa|in-tune', 'Ma♯|in-tune', 'Pa|in-tune', 'Ni|in-tune',
        'Re|out-of-raga', 'Ga|out-of-raga', 'Dha|out-of-raga', 'Ma|out-of-raga',
      ]),
    )
  await expect
    .poll(() => alerts(page), { timeout: LOOP_MS + 12_000, intervals: [500] })
    .toEqual(expect.arrayContaining([expect.stringContaining('varjit in Todi')]))
})

test('microphone: devices are listed after permission and can be switched while listening', async ({ page }) => {
  await page.goto('./')
  await expect(page.locator('#mic-device option')).toHaveCount(1)
  await page.getByRole('button', { name: 'Start listening' }).click()
  await expect.poll(() => page.locator('#mic-device option').count()).toBeGreaterThan(1)

  const values = await page.locator('#mic-device option').evaluateAll((os) => os.map((o) => (o as HTMLOptionElement).value))
  await page.selectOption('#mic-device', values[1])
  await expect(page.getByRole('button', { name: 'Stop listening' })).toBeVisible()
  await expect(page.locator('#mic-device')).toHaveValue(values[1])

  await page.locator('#mic-echo-cancellation').uncheck()
  await expect(page.getByRole('button', { name: 'Stop listening' })).toBeVisible()
  await expect(page.locator('.feedback .error')).toHaveCount(0)
})

test('tanpura: recordings load and follow the chosen Sa and instrument', async ({ page }) => {
  const errors = trackErrors(page)
  const audio: Array<{ url: string; status: number }> = []
  page.on('response', (r) => {
    if (r.url().includes('/tanpura/')) audio.push({ url: r.url(), status: r.status() })
  })
  await page.goto('./')
  const hint = page.locator('.panel .hint').first()
  const sa = page.locator('.panel select')

  await page.getByRole('button', { name: 'Play' }).click()
  await expect(hint).toHaveText('Acoustic tanpura (recorded in C#), as recorded')

  // A female Sa is served by the same recording an octave down, not a large upward shift.
  await sa.nth(0).selectOption('A')
  await expect(hint).toHaveText('Acoustic tanpura (recorded in C#), down 4 semitones')

  await page.selectOption('#tanpura-instrument', { label: '8-string tambura (recorded in D#)' })
  await sa.nth(0).selectOption('E')
  await expect(hint).toHaveText('8-string tambura (recorded in D#), up 1 semitone')

  await page.getByRole('button', { name: 'Stop' }).click()
  await expect(page.getByRole('button', { name: 'Play' })).toBeVisible()

  expect(audio.length).toBeGreaterThanOrEqual(2)
  expect(audio.filter((a) => a.status >= 400)).toEqual([])
  expect(errors).toEqual([])
})

test('choices survive a reload', async ({ page }) => {
  await page.goto('./')
  await page.selectOption('#raga', 'todi')
  await page.selectOption('#tanpura-instrument', { label: 'Flat tanpura (recorded in E)' })
  await page.locator('#tanpura-brightness').fill('-6')
  await page.locator('#mic-echo-cancellation').uncheck()

  await page.reload()
  await expect(page.locator('#raga')).toHaveValue('todi')
  await expect(page.locator('#tanpura-instrument option:checked')).toHaveText('Flat tanpura (recorded in E)')
  await expect(page.locator('#tanpura-brightness')).toHaveValue('-6')
  await expect(page.locator('#mic-echo-cancellation')).not.toBeChecked()
})
