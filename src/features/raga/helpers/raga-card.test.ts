import { describe, expect, it } from 'vitest'
import { RAGA_TIME } from '@/constants'
import { RAGAS, YAMAN, type Raga } from '@/domain'
import { alertText, describeRaga } from './raga-card'

const TODI = RAGAS.find((raga) => raga.id === 'todi') as Raga
const labels = (swaras: readonly { label: string }[]) => swaras.map((swara) => swara.label)

describe('describeRaga', () => {
  it('AC5: gives the name, the time of day in words and the thaat', () => {
    expect(describeRaga(YAMAN)).toMatchObject({ name: 'Yaman', time: 'Evening', thaat: 'Kalyan thaat' })
    expect(describeRaga(TODI)).toMatchObject({ name: 'Todi', time: 'Late morning', thaat: 'Todi thaat' })
  })

  it('AC5: has words for every time of day', () => {
    const times = Object.values(RAGA_TIME)
    const worded = times.map((time) => describeRaga({ ...YAMAN, time }).time)
    expect(worded.every((words) => words.length > 0)).toBe(true)
    expect(new Set(worded).size).toBe(times.length)
  })

  it('AC6: gives the aroha and the avaroha as swaras in order', () => {
    expect(labels(describeRaga(YAMAN).aroha)).toEqual(['Ni', 'Re', 'Ga', 'Ma♯', 'Dha', 'Ni', 'Sa'])
    expect(labels(describeRaga(YAMAN).avaroha)).toEqual(['Sa', 'Ni', 'Dha', 'Pa', 'Ma♯', 'Ga', 'Re', 'Sa'])
    expect(labels(describeRaga(TODI).aroha)).toEqual(['Sa', 'Re♭', 'Ga♭', 'Ma♯', 'Dha♭', 'Ni', 'Sa'])
  })

  it('AC7: gives the vadi and the samvadi', () => {
    expect(describeRaga(YAMAN)).toMatchObject({ vadi: { label: 'Ga' }, samvadi: { label: 'Ni' } })
    expect(describeRaga(TODI)).toMatchObject({ vadi: { label: 'Dha♭' }, samvadi: { label: 'Ga♭' } })
  })

  it('AC8: gives the one-line description', () => {
    expect(describeRaga(YAMAN).description).toBe(YAMAN.description)
  })
})

describe('alertText', () => {
  it("AC10: the raga's hint for a held varjit swara", () => {
    expect(alertText(YAMAN, 'm')).toBe(YAMAN.hints.m)
    expect(alertText(TODI, 'R')).toBe(TODI.hints.R)
  })

  it('AC10: a plain sentence when the raga has no hint for it', () => {
    const noHints: Raga = { ...YAMAN, hints: {} }
    expect(alertText(noHints, 'm')).toBe('Ma is not used in Yaman.')
    expect(alertText(noHints, 'r')).toBe('komal Re is not used in Yaman.')
  })

  it('AC11: nothing when no varjit swara is held', () => {
    expect(alertText(YAMAN, null)).toBeNull()
  })
})
