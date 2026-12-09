import { describe, expect, it } from 'vitest'
import { brightnessText, describeShift } from './shift'

describe('describeShift', () => {
  it('AC14: a recording at the singer\'s Sa is "as recorded"', () => {
    expect(describeShift(0)).toEqual({ message: 'asRecorded', semitones: 0 })
  })

  it('AC14: a shift too small to show as a tenth is "as recorded" too', () => {
    expect(describeShift(0.04)).toEqual({ message: 'asRecorded', semitones: 0 })
    expect(describeShift(-0.04)).toEqual({ message: 'asRecorded', semitones: 0 })
  })

  it('AC14: says which way and how far, without a sign on the number', () => {
    expect(describeShift(-4)).toEqual({ message: 'downSemitones', semitones: 4 })
    expect(describeShift(2.5)).toEqual({ message: 'upSemitones', semitones: 2.5 })
  })

  it('AC14: exactly one semitone has its own message, for English\'s singular', () => {
    expect(describeShift(1)).toEqual({ message: 'upOneSemitone', semitones: 1 })
    expect(describeShift(-1.04)).toEqual({ message: 'downOneSemitone', semitones: 1 })
  })

  it('AC14: the number has at most one decimal place', () => {
    expect(describeShift(-3.96).semitones).toBe(4)
    expect(describeShift(2.449).semitones).toBe(2.4)
    expect(describeShift(0.96)).toEqual({ message: 'upOneSemitone', semitones: 1 })
  })
})

describe('brightnessText', () => {
  it('AC13: shows a plus sign above zero, a minus sign below and none at zero', () => {
    expect(brightnessText(3)).toBe('+3')
    expect(brightnessText(-6)).toBe('-6')
    expect(brightnessText(0)).toBe('0')
  })
})
