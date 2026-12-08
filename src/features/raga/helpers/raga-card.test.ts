import { describe, expect, it, vi } from 'vitest'
import { RAGA_TIME } from '@/constants'
import { RAGAS, YAMAN, type Raga } from '@/domain'
import { alertText, describeRaga, ragaChooser } from './raga-card'

const TODI = RAGAS.find((raga) => raga.id === 'todi') as Raga
const labels = (swaras: readonly { label: string }[]) => swaras.map((swara) => swara.label)

describe('describeRaga', () => {
  it('AC5: gives the messages for the name, the time of day and the thaat', () => {
    expect(describeRaga(YAMAN)).toMatchObject({ name: 'yaman', time: 'evening', thaat: 'kalyanThaat' })
    expect(describeRaga(TODI)).toMatchObject({ name: 'todi', time: 'lateMorning', thaat: 'todiThaat' })
  })

  it('AC5: has a message for every time of day', () => {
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

  it('AC7: gives the messages that name the vadi and the samvadi in full', () => {
    expect(describeRaga(YAMAN)).toMatchObject({ vadi: 'ga', samvadi: 'ni' })
    expect(describeRaga(TODI)).toMatchObject({ vadi: 'komalDha', samvadi: 'komalGa' })
  })

  it('AC8: gives the message for the one-line description', () => {
    expect(describeRaga(YAMAN).description).toBe('yamanDescription')
    expect(describeRaga(TODI).description).toBe('todiDescription')
  })
})

describe('ragaChooser', () => {
  it('AC2: hands on the raga whose tab was chosen, and ignores an id that is no raga', () => {
    const onChange = vi.fn()
    const choose = ragaChooser(onChange)
    choose('todi')
    choose('no-such-raga')
    expect(onChange.mock.calls).toEqual([[TODI]])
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
