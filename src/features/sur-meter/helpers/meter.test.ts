import { describe, expect, it } from 'vitest'
import { DEFAULT_THRESHOLDS, SWARA_BY_ID, type Intonation, type SwaraId, type SwaraReading } from '@/domain'
import { IN_TUNE_ZONE_DEGREES, describeMeter, needleDegrees } from './meter'

/** A reading of `id` in madhya saptak, `cents` away from its exact pitch. */
function reading(id: SwaraId, cents: number): SwaraReading {
  const swara = SWARA_BY_ID[id]
  return { swara, octave: 0, saptak: 'madhya', cents, frequency: 220, centsFromSa: swara.cents + cents }
}

const singing = (id: SwaraId, cents: number, intonation: Intonation) =>
  describeMeter({ listening: true, reading: reading(id, cents), intonation })

describe('describeMeter: state and pill', () => {
  it('AC1: not listening is paused', () => {
    expect(describeMeter({ listening: false, reading: null, intonation: null })).toMatchObject({ state: 'paused', pill: 'Paused' })
  })

  it('AC1: a reading that arrives while not listening is ignored', () => {
    const view = describeMeter({ listening: false, reading: reading('G', 4), intonation: 'in-tune' })
    expect(view).toMatchObject({ state: 'paused', pill: 'Paused', cents: null, needle: null, hint: null })
  })

  it('AC2: listening with no sustained pitch is silent', () => {
    expect(describeMeter({ listening: true, reading: null, intonation: null })).toMatchObject({ state: 'silent', pill: 'Listening' })
  })

  it('AC3: in tune', () => {
    expect(singing('G', 4, 'in-tune')).toMatchObject({ state: 'in-tune', pill: 'In tune' })
  })

  it('AC4: slightly off names the direction', () => {
    expect(singing('G', 24, 'slightly-off')).toMatchObject({ state: 'slightly-off', pill: 'Slightly sharp' })
    expect(singing('G', -24, 'slightly-off')).toMatchObject({ state: 'slightly-off', pill: 'Slightly flat' })
  })

  it('AC5: off names the direction', () => {
    expect(singing('G', 44, 'off')).toMatchObject({ state: 'off', pill: 'Sharp' })
    expect(singing('G', -44, 'off')).toMatchObject({ state: 'off', pill: 'Flat' })
  })

  it('AC6: out of raga whatever the deviation', () => {
    expect(singing('m', 2, 'out-of-raga')).toMatchObject({ state: 'out-of-raga', pill: 'Out of raga' })
    expect(singing('m', -40, 'out-of-raga')).toMatchObject({ state: 'out-of-raga', pill: 'Out of raga' })
  })
})

describe('describeMeter: cents and needle', () => {
  it.each([
    [4.4, '+4¢'],
    [-12.2, '-12¢'],
    [0, '0¢'],
    [-0.4, '0¢'],
    [0.4, '0¢'],
  ])('AC9: a deviation of %f cents reads %s', (cents, text) => {
    expect(singing('G', cents, 'in-tune').cents).toBe(text)
  })

  it.each([
    [0, 0],
    [50, 90],
    [-50, -90],
    [25, 45],
    [-10, -18],
    [80, 90],
    [-200, -90],
  ])('AC10: %f cents turns the needle %f degrees', (cents, degrees) => {
    expect(needleDegrees(cents)).toBeCloseTo(degrees, 6)
  })

  it('AC10: the three states with an allowed swara have a needle', () => {
    expect(singing('G', 4, 'in-tune').needle).toBeCloseTo(needleDegrees(4), 6)
    expect(singing('G', 24, 'slightly-off').needle).toBeCloseTo(needleDegrees(24), 6)
    expect(singing('G', -44, 'off').needle).toBeCloseTo(needleDegrees(-44), 6)
  })

  it('AC11: the in-tune zone ends exactly at the in-tune threshold', () => {
    expect(IN_TUNE_ZONE_DEGREES).toBeCloseTo(needleDegrees(DEFAULT_THRESHOLDS.inTune), 6)
    expect(needleDegrees(-DEFAULT_THRESHOLDS.inTune)).toBeCloseTo(-IN_TUNE_ZONE_DEGREES, 6)
  })

  it('AC12: no needle and no cents value when out of raga, paused or silent', () => {
    expect(singing('m', 12, 'out-of-raga')).toMatchObject({ cents: null, needle: null })
    expect(describeMeter({ listening: false, reading: null, intonation: null })).toMatchObject({ cents: null, needle: null })
    expect(describeMeter({ listening: true, reading: null, intonation: null })).toMatchObject({ cents: null, needle: null })
  })
})

describe('describeMeter: hint', () => {
  it('AC13: slightly off says which way to ease, with the swara label', () => {
    expect(singing('G', 24, 'slightly-off').hint).toBe('Ease down a little to settle on Ga.')
    expect(singing('M', -24, 'slightly-off').hint).toBe('Ease up a little to settle on Ma♯.')
  })

  it('AC14: off says which way to come', () => {
    expect(singing('G', 44, 'off').hint).toBe('Come down to Ga.')
    expect(singing('r', -44, 'off').hint).toBe('Come up to Re♭.')
  })

  it('AC15: no hint in any other state', () => {
    expect(singing('G', 4, 'in-tune').hint).toBeNull()
    expect(singing('m', 30, 'out-of-raga').hint).toBeNull()
    expect(describeMeter({ listening: true, reading: null, intonation: null }).hint).toBeNull()
    expect(describeMeter({ listening: false, reading: null, intonation: null }).hint).toBeNull()
  })
})

describe('describeMeter: status text', () => {
  it('AC16: the swara name and the pill text, without the cents value', () => {
    expect(singing('M', 4, 'in-tune').status).toBe('tivra Ma, in tune')
    expect(singing('G', 24, 'slightly-off').status).toBe('Ga, slightly sharp')
    expect(singing('m', 4, 'out-of-raga').status).toBe('Ma, out of raga')
  })

  it('AC16: only the pill text when there is no swara', () => {
    expect(describeMeter({ listening: true, reading: null, intonation: null }).status).toBe('Listening')
    expect(describeMeter({ listening: false, reading: null, intonation: null }).status).toBe('Paused')
  })
})
