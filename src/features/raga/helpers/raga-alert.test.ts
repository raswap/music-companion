import { describe, expect, it } from 'vitest'
import { RAGAS, YAMAN, type Raga } from '@/domain'
import { describeAlert } from './raga-alert'

const TODI = RAGAS.find((raga) => raga.id === 'todi') as Raga

describe('describeAlert', () => {
  it('AC10: names the held varjit swara, the raga and the swara to sing in its place', () => {
    expect(describeAlert(YAMAN, 'm')).toEqual({ message: 'varjitUseInstead', swara: 'ma', raga: 'yaman', instead: 'tivraMa' })
    expect(describeAlert(TODI, 'R')).toEqual({ message: 'varjitUseInstead', swara: 're', raga: 'todi', instead: 'komalRe' })
  })

  it('AC10: says only that the swara is not used when the raga has none with its letter', () => {
    const noMa: Raga = { ...YAMAN, allowed: ['S', 'R', 'G', 'P', 'D', 'N'] }
    expect(describeAlert(noMa, 'm')).toEqual({ message: 'notUsed', swara: 'ma', raga: 'yaman', instead: null })
  })

  it('AC11: nothing when no varjit swara is held', () => {
    expect(describeAlert(YAMAN, null)).toBeNull()
  })
})
