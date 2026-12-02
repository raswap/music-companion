import { describe, expect, it } from 'vitest'
import { SWARA_MARK } from './swara-mark'

describe('SWARA_MARK (sargam ladder spec, AC2; sur meter spec, AC7)', () => {
  it('AC2: draws nothing for a shuddh swara', () => {
    expect(SWARA_MARK.shuddh).toBe('')
  })

  it('AC2: draws a line below a komal swara and a stroke above tivra Ma', () => {
    expect(SWARA_MARK.komal).toContain('after:top-full')
    expect(SWARA_MARK.tivra).toContain('before:bottom-full')
  })

  it('AC2: sizes the marks from the letter, so one definition fits the dial and the ladder', () => {
    const sizes = [SWARA_MARK.komal, SWARA_MARK.tivra].join(' ').match(/(?:h|w)-[a-z-]+/g) ?? []
    expect(sizes.length).toBeGreaterThan(0)
    expect(sizes.every((size) => size.includes('mark'))).toBe(true)
  })
})
