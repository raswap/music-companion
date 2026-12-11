import { describe, expect, it } from 'vitest'
import { parseSavedSa } from './saved-sa'

const saved = (value: unknown) => parseSavedSa(JSON.stringify(value))

describe('parseSavedSa', () => {
  it('AC8: reads back a saved Sa: note, octave and fine tuning', () => {
    expect(saved({ note: 'A', octave: 2, fineCents: -7 })).toEqual({ note: 'A', octave: 2, fineCents: -7 })
    expect(saved({ note: 'G#', octave: 4, fineCents: 50 })).toEqual({ note: 'G#', octave: 4, fineCents: 50 })
  })

  it('AC8: keeps only the three parts of a Sa', () => {
    expect(saved({ note: 'D', octave: 3, fineCents: 0, extra: 'x' })).toEqual({ note: 'D', octave: 3, fineCents: 0 })
  })

  it('AC9: nothing saved is no Sa', () => {
    expect(parseSavedSa(null)).toBeNull()
  })

  it('AC9: text that cannot be read is no Sa', () => {
    expect(parseSavedSa('C#3')).toBeNull()
    expect(parseSavedSa('{"note":')).toBeNull()
    expect(saved('A')).toBeNull()
    expect(saved(null)).toBeNull()
  })

  it('AC9: a note or an octave the control does not offer is no Sa', () => {
    expect(saved({ note: 'H', octave: 3, fineCents: 0 })).toBeNull()
    expect(saved({ note: 'Db', octave: 3, fineCents: 0 })).toBeNull()
    expect(saved({ note: 'C', octave: 5, fineCents: 0 })).toBeNull()
    expect(saved({ note: 'C', octave: 1, fineCents: 0 })).toBeNull()
    expect(saved({ note: 'C', fineCents: 0 })).toBeNull()
  })

  it('AC9: a fine tuning the slider cannot show is no Sa', () => {
    expect(saved({ note: 'C', octave: 3, fineCents: 51 })).toBeNull()
    expect(saved({ note: 'C', octave: 3, fineCents: 0.5 })).toBeNull()
    expect(saved({ note: 'C', octave: 3, fineCents: '12' })).toBeNull()
    expect(saved({ note: 'C', octave: 3 })).toBeNull()
  })
})
