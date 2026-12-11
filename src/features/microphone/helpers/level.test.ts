import { describe, expect, it } from 'vitest'
import { describeLevel } from './level'

/** The RMS level that is `decibels` below full scale. */
const at = (decibels: number) => 10 ** (decibels / 20)

describe('describeLevel (microphone spec)', () => {
  it('AC3: the bar is empty at -60 dBFS, full at 0 dBFS and even in between', () => {
    expect(describeLevel(at(0)).fill).toBeCloseTo(1, 6)
    expect(describeLevel(at(-30)).fill).toBeCloseTo(0.5, 6)
    expect(describeLevel(at(-45)).fill).toBeCloseTo(0.25, 6)
    expect(describeLevel(at(-60)).fill).toBeCloseTo(0, 6)
  })

  it('AC3: it stays within the bar for silence, for less than -60 dBFS and for more than full scale', () => {
    expect(describeLevel(0).fill).toBe(0)
    expect(describeLevel(at(-90)).fill).toBe(0)
    expect(describeLevel(2).fill).toBe(1)
  })

  it('AC4: quieter than -50 dBFS is "no input"; at or above it, sound is arriving', () => {
    expect(describeLevel(at(-50.5))).toMatchObject({ quiet: true, word: 'noInput' })
    expect(describeLevel(0)).toMatchObject({ quiet: true, word: 'noInput' })
    expect(describeLevel(at(-49.5))).toMatchObject({ quiet: false, word: 'micLevel' })
    expect(describeLevel(at(-10))).toMatchObject({ quiet: false, word: 'micLevel' })
  })

  it('AC5: the value for assistive technology is a whole number from 0 to 100', () => {
    expect(describeLevel(at(-30)).percent).toBe(50)
    expect(describeLevel(at(-44)).percent).toBe(27)
    expect(describeLevel(0).percent).toBe(0)
    expect(describeLevel(2).percent).toBe(100)
  })
})
