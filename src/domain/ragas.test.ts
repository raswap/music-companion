import { describe, expect, it } from 'vitest'
import { INTONATION, RAGA_TIME } from '@/constants'
import { RAGAS, TODI, YAMAN, classify, isAllowed, ragaById, swaraToUseInstead, type Raga } from './ragas'
import { frequencyToSwara, swaraToFrequency, type SwaraId } from './swaras'

const SA = 220

describe('Yaman', () => {
  it('allows all shuddh swaras plus tivra Ma', () => {
    for (const id of ['S', 'R', 'G', 'M', 'P', 'D', 'N'] as SwaraId[]) {
      expect(isAllowed(YAMAN, id)).toBe(true)
    }
  })

  it('forbids shuddh Ma and all komal swaras', () => {
    for (const id of ['m', 'r', 'g', 'd', 'n'] as SwaraId[]) {
      expect(isAllowed(YAMAN, id)).toBe(false)
      expect(YAMAN.hints[id]).toBeTruthy()
    }
  })

  it('aroha and avaroha only use allowed swaras', () => {
    for (const id of [...YAMAN.aroha, ...YAMAN.avaroha]) {
      expect(isAllowed(YAMAN, id)).toBe(true)
    }
  })
})

describe('Todi', () => {
  it('allows komal Re, Ga, Dha with tivra Ma and shuddh Ni', () => {
    for (const id of ['S', 'r', 'g', 'M', 'P', 'd', 'N'] as SwaraId[]) {
      expect(isAllowed(TODI, id)).toBe(true)
    }
  })

  it('forbids the shuddh Re, Ga, Dha, shuddh Ma and komal Ni', () => {
    for (const id of ['R', 'G', 'm', 'D', 'n'] as SwaraId[]) {
      expect(isAllowed(TODI, id)).toBe(false)
      expect(TODI.hints[id]).toBeTruthy()
    }
  })

  it('aroha and avaroha only use allowed swaras', () => {
    for (const id of [...TODI.aroha, ...TODI.avaroha]) {
      expect(isAllowed(TODI, id)).toBe(true)
    }
  })

  it('has vadi and samvadi inside the raga', () => {
    expect(isAllowed(TODI, TODI.vadi)).toBe(true)
    expect(isAllowed(TODI, TODI.samvadi)).toBe(true)
  })

  it('flags shuddh Ga as out of raga but accepts komal Ga', () => {
    const at = (id: SwaraId) => frequencyToSwara(swaraToFrequency(id, SA), SA)
    expect(classify(TODI, at('G'))).toBe(INTONATION.OUT_OF_RAGA)
    expect(classify(TODI, at('g'))).toBe(INTONATION.IN_TUNE)
  })
})

describe('RAGAS registry', () => {
  it('has unique ids and resolves by id', () => {
    const ids = RAGAS.map((r) => r.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ragaById('todi')).toBe(TODI)
    expect(ragaById('yaman')).toBe(YAMAN)
    expect(ragaById('nope')).toBeUndefined()
  })

  it('every raga has seven swaras, every varjit swara has a hint', () => {
    for (const raga of RAGAS) {
      expect(raga.allowed).toHaveLength(7)
      const varjit = (['S','r','R','g','G','m','M','P','d','D','n','N'] as SwaraId[]).filter((s) => !isAllowed(raga, s))
      for (const v of varjit) expect(raga.hints[v], `${raga.name} hint for ${v}`).toBeTruthy()
    }
  })
})

describe('classify', () => {
  const at = (id: SwaraId, offsetCents: number) =>
    frequencyToSwara(swaraToFrequency(id, SA) * 2 ** (offsetCents / 1200), SA)

  it('grades intonation by cents deviation', () => {
    expect(classify(YAMAN, at('G', 5))).toBe(INTONATION.IN_TUNE)
    expect(classify(YAMAN, at('G', -14))).toBe(INTONATION.IN_TUNE)
    expect(classify(YAMAN, at('G', 25))).toBe(INTONATION.SLIGHTLY_OFF)
    expect(classify(YAMAN, at('G', 45))).toBe(INTONATION.OFF)
  })

  it('flags shuddh Ma as out of raga even when perfectly in tune', () => {
    expect(classify(YAMAN, at('m', 0))).toBe(INTONATION.OUT_OF_RAGA)
  })

  it('accepts tivra Ma', () => {
    expect(classify(YAMAN, at('M', 0))).toBe(INTONATION.IN_TUNE)
  })
})

describe('swaraToUseInstead (sargam ladder spec, AC8)', () => {
  /** A raga with no Ma and no Ni, to stand for one that lacks a letter. */
  const FIVE_SWARAS: Raga = { ...YAMAN, id: 'five', name: 'Five', allowed: ['S', 'R', 'G', 'P', 'D'] }

  it.each([
    { raga: YAMAN, varjit: 'm', instead: 'M' },
    { raga: YAMAN, varjit: 'r', instead: 'R' },
    { raga: YAMAN, varjit: 'n', instead: 'N' },
    { raga: TODI, varjit: 'R', instead: 'r' },
    { raga: TODI, varjit: 'G', instead: 'g' },
    { raga: TODI, varjit: 'm', instead: 'M' },
    { raga: TODI, varjit: 'D', instead: 'd' },
    { raga: TODI, varjit: 'n', instead: 'N' },
  ] as const)('AC8: in $raga.name, the swara to sing instead of $varjit is $instead', ({ raga, varjit, instead }) => {
    expect(swaraToUseInstead(raga, varjit)).toBe(instead)
  })

  it('AC8: none when the raga has no swara with that letter', () => {
    expect(swaraToUseInstead(FIVE_SWARAS, 'm')).toBeNull()
    expect(swaraToUseInstead(FIVE_SWARAS, 'M')).toBeNull()
    expect(swaraToUseInstead(FIVE_SWARAS, 'n')).toBeNull()
  })

  it('AC8: none for a swara the raga allows', () => {
    expect(swaraToUseInstead(YAMAN, 'G')).toBeNull()
    expect(swaraToUseInstead(TODI, 'r')).toBeNull()
  })
})

describe('time of day (raga card spec, AC5)', () => {
  it('AC5: every raga has a time of day from the enum', () => {
    const times = Object.values(RAGA_TIME) as string[]
    expect(RAGAS.every((raga) => times.includes(raga.time))).toBe(true)
  })

  it('AC5: Yaman is an evening raga and Todi a late-morning one', () => {
    expect(YAMAN.time).toBe(RAGA_TIME.EVENING)
    expect(TODI.time).toBe(RAGA_TIME.LATE_MORNING)
  })
})
