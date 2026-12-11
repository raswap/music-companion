import { describe, expect, it, vi } from 'vitest'
import { DEFAULT_SA, saToHz, type SaSetting } from '@/domain'
import { VOICE } from '../constants/sa'
import { NOTE_CHOICES, describeSa, saSetters } from './sa-view'

const A2_SHARP_12: SaSetting = { note: 'A', octave: 2, fineCents: 12 }

describe('NOTE_CHOICES', () => {
  it('AC1: lists the twelve notes from A up to G#', () => {
    expect(NOTE_CHOICES.map((choice) => choice.note)).toEqual(['A', 'A#', 'B', 'C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#'])
  })

  it('AC1: gives each its harmonium key: white keys counted from C, black keys from C#', () => {
    const keys = Object.fromEntries(NOTE_CHOICES.map(({ note, message, number }) => [note, `${message} ${number}`]))
    expect(keys).toEqual({
      C: 'whiteKey 1',
      'C#': 'blackKey 1',
      D: 'whiteKey 2',
      'D#': 'blackKey 2',
      E: 'whiteKey 3',
      F: 'whiteKey 4',
      'F#': 'blackKey 3',
      G: 'whiteKey 5',
      'G#': 'blackKey 4',
      A: 'whiteKey 6',
      'A#': 'blackKey 5',
      B: 'whiteKey 7',
    })
  })
})

describe('describeSa', () => {
  it('AC3: gives the Sa as written and its frequency to one decimal place', () => {
    expect(describeSa(DEFAULT_SA, null)).toMatchObject({ sa: 'C#3', hertz: '138.6' })
    expect(describeSa(A2_SHARP_12, null)).toMatchObject({ sa: 'A2 +12¢', hertz: '110.8' })
  })

  it('AC7: gives the fine tuning as shown beside its slider', () => {
    expect(describeSa(A2_SHARP_12, null).fine).toBe('+12¢')
    expect(describeSa(DEFAULT_SA, null).fine).toBe('0¢')
    expect(describeSa({ ...DEFAULT_SA, fineCents: -7 }, null).fine).toBe('-7¢')
  })

  it('AC5: a pitch heard within range can be captured as its note, octave and fine tuning', () => {
    const heard = saToHz({ note: 'G#', octave: 3, fineCents: -20 })
    expect(describeSa(DEFAULT_SA, heard)).toMatchObject({ voice: VOICE.IN_RANGE, captured: { note: 'G#', octave: 3, fineCents: -20 }, hint: null })
  })

  it('AC6: with nothing heard there is nothing to capture, and the line says what to do', () => {
    expect(describeSa(DEFAULT_SA, null)).toMatchObject({ voice: VOICE.SILENT, captured: null, hint: 'singYourSa' })
  })

  it('AC6: a pitch below C2 or above B4 is not captured, and the same line shows', () => {
    const low = describeSa(DEFAULT_SA, saToHz({ note: 'A', octave: 1, fineCents: 0 }))
    const high = describeSa(DEFAULT_SA, saToHz({ note: 'C', octave: 5, fineCents: 0 }))
    expect(low).toMatchObject({ voice: VOICE.OUT_OF_RANGE, captured: null, hint: 'singYourSa' })
    expect(high).toMatchObject({ voice: VOICE.OUT_OF_RANGE, captured: null, hint: 'singYourSa' })
  })

  it('AC6: the two ends of the range, C2 and B4, are within it', () => {
    expect(describeSa(DEFAULT_SA, saToHz({ note: 'C', octave: 2, fineCents: 0 })).voice).toBe(VOICE.IN_RANGE)
    expect(describeSa(DEFAULT_SA, saToHz({ note: 'B', octave: 4, fineCents: 0 })).voice).toBe(VOICE.IN_RANGE)
  })
})

describe('saSetters', () => {
  it('AC4: each control changes its own part of the Sa and leaves the others', () => {
    const onChange = vi.fn()
    const set = saSetters(A2_SHARP_12, onChange, null)
    set.note('D')
    set.octave(4)
    set.fineCents(-3)
    expect(onChange.mock.calls.map(([sa]) => sa)).toEqual([
      { note: 'D', octave: 2, fineCents: 12 },
      { note: 'A', octave: 4, fineCents: 12 },
      { note: 'A', octave: 2, fineCents: -3 },
    ])
  })

  it('AC1: a note the control does not offer changes nothing', () => {
    const onChange = vi.fn()
    saSetters(DEFAULT_SA, onChange, null).note('H')
    expect(onChange).not.toHaveBeenCalled()
  })

  it('AC5: capturing sets the whole Sa to the one heard, and does nothing when there is none', () => {
    const onChange = vi.fn()
    const heard: SaSetting = { note: 'G#', octave: 3, fineCents: -20 }
    saSetters(DEFAULT_SA, onChange, heard).capture()
    saSetters(DEFAULT_SA, onChange, null).capture()
    expect(onChange.mock.calls).toEqual([[heard]])
  })
})
