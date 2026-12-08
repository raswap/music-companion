import { describe, expect, it } from 'vitest'
import { INTONATION, type Intonation } from '@/constants'
import { DEFAULT_THRESHOLDS, SWARA_BY_ID, type SwaraId, type SwaraReading } from '@/domain'
import { METER_STATE } from '../constants/meter'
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
    expect(describeMeter({ listening: false, reading: null, intonation: null })).toMatchObject({ state: METER_STATE.PAUSED, pill: 'paused' })
  })

  it('AC1: a reading that arrives while not listening is ignored', () => {
    const view = describeMeter({ listening: false, reading: reading('G', 4), intonation: INTONATION.IN_TUNE })
    expect(view).toMatchObject({ state: METER_STATE.PAUSED, pill: 'paused', cents: null, needle: null, hint: null })
  })

  it('AC2: listening with no sustained pitch is silent', () => {
    expect(describeMeter({ listening: true, reading: null, intonation: null })).toMatchObject({ state: METER_STATE.SILENT, pill: 'listening' })
  })

  it('AC3: in tune', () => {
    expect(singing('G', 4, INTONATION.IN_TUNE)).toMatchObject({ state: METER_STATE.IN_TUNE, pill: 'inTune' })
  })

  it('AC4: slightly off names the direction', () => {
    expect(singing('G', 24, INTONATION.SLIGHTLY_OFF)).toMatchObject({ state: METER_STATE.SLIGHTLY_OFF, pill: 'slightlySharp' })
    expect(singing('G', -24, INTONATION.SLIGHTLY_OFF)).toMatchObject({ state: METER_STATE.SLIGHTLY_OFF, pill: 'slightlyFlat' })
  })

  it('AC5: off names the direction', () => {
    expect(singing('G', 44, INTONATION.OFF)).toMatchObject({ state: METER_STATE.OFF, pill: 'sharp' })
    expect(singing('G', -44, INTONATION.OFF)).toMatchObject({ state: METER_STATE.OFF, pill: 'flat' })
  })

  it('AC6: out of raga whatever the deviation', () => {
    expect(singing('m', 2, INTONATION.OUT_OF_RAGA)).toMatchObject({ state: METER_STATE.OUT_OF_RAGA, pill: 'outOfRaga' })
    expect(singing('m', -40, INTONATION.OUT_OF_RAGA)).toMatchObject({ state: METER_STATE.OUT_OF_RAGA, pill: 'outOfRaga' })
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
    expect(singing('G', cents, INTONATION.IN_TUNE).cents).toBe(text)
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
    expect(singing('G', 4, INTONATION.IN_TUNE).needle).toBeCloseTo(needleDegrees(4), 6)
    expect(singing('G', 24, INTONATION.SLIGHTLY_OFF).needle).toBeCloseTo(needleDegrees(24), 6)
    expect(singing('G', -44, INTONATION.OFF).needle).toBeCloseTo(needleDegrees(-44), 6)
  })

  it('AC11: the in-tune zone ends exactly at the in-tune threshold', () => {
    expect(IN_TUNE_ZONE_DEGREES).toBeCloseTo(needleDegrees(DEFAULT_THRESHOLDS.inTune), 6)
    expect(needleDegrees(-DEFAULT_THRESHOLDS.inTune)).toBeCloseTo(-IN_TUNE_ZONE_DEGREES, 6)
  })

  it('AC12: no needle and no cents value when out of raga, paused or silent', () => {
    expect(singing('m', 12, INTONATION.OUT_OF_RAGA)).toMatchObject({ cents: null, needle: null })
    expect(describeMeter({ listening: false, reading: null, intonation: null })).toMatchObject({ cents: null, needle: null })
    expect(describeMeter({ listening: true, reading: null, intonation: null })).toMatchObject({ cents: null, needle: null })
  })
})

describe('describeMeter: hint', () => {
  it('AC13: slightly off says which way to ease', () => {
    expect(singing('G', 24, INTONATION.SLIGHTLY_OFF).hint).toBe('easeDown')
    expect(singing('M', -24, INTONATION.SLIGHTLY_OFF).hint).toBe('easeUp')
  })

  it('AC14: off says which way to come', () => {
    expect(singing('G', 44, INTONATION.OFF).hint).toBe('comeDown')
    expect(singing('r', -44, INTONATION.OFF).hint).toBe('comeUp')
  })

  it('AC15: no hint in any other state', () => {
    expect(singing('G', 4, INTONATION.IN_TUNE).hint).toBeNull()
    expect(singing('m', 30, INTONATION.OUT_OF_RAGA).hint).toBeNull()
    expect(describeMeter({ listening: true, reading: null, intonation: null }).hint).toBeNull()
    expect(describeMeter({ listening: false, reading: null, intonation: null }).hint).toBeNull()
  })
})

describe('describeMeter: the reading to show', () => {
  it('AC7: the reading being sung', () => {
    const sung = reading('M', 4)
    expect(describeMeter({ listening: true, reading: sung, intonation: INTONATION.IN_TUNE }).reading).toBe(sung)
    expect(describeMeter({ listening: true, reading: sung, intonation: INTONATION.OUT_OF_RAGA }).reading).toBe(sung)
  })

  it('AC7: none when paused or silent', () => {
    expect(describeMeter({ listening: false, reading: reading('G', 4), intonation: INTONATION.IN_TUNE }).reading).toBeNull()
    expect(describeMeter({ listening: true, reading: null, intonation: null }).reading).toBeNull()
  })
})

describe('describeMeter: the frequency', () => {
  it('AC8: in hertz to one decimal place, as text', () => {
    expect(singing('G', 4, INTONATION.IN_TUNE).hertz).toBe('220.0')
    expect(describeMeter({ listening: true, reading: { ...reading('G', 4), frequency: 173.24 }, intonation: INTONATION.IN_TUNE }).hertz).toBe('173.2')
  })

  it('AC8: none when paused or silent', () => {
    expect(describeMeter({ listening: false, reading: reading('G', 4), intonation: INTONATION.IN_TUNE }).hertz).toBeNull()
    expect(describeMeter({ listening: true, reading: null, intonation: null }).hertz).toBeNull()
  })
})
