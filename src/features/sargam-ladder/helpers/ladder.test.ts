import { describe, expect, it } from 'vitest'
import { INTONATION, type Intonation } from '@/constants'
import { RAGAS, SWARA_BY_ID, YAMAN, type Raga, type SwaraId, type SwaraReading } from '@/domain'
import { ARROW, LADDER_BLOCK } from '../constants/ladder'
import { describeLadder, isSungState } from './ladder'

const TODI = RAGAS.find((raga) => raga.id === 'todi') as Raga

/** A reading of `id`, `cents` from exact, `octave` saptaks above madhya. */
function reading(id: SwaraId, cents = 0, octave = 0): SwaraReading {
  const swara = SWARA_BY_ID[id]
  return { swara, octave, saptak: 'madhya', cents, frequency: 220, centsFromSa: swara.cents + cents }
}

const singing = (raga: Raga, intonation: Intonation, sung: SwaraReading) =>
  describeLadder({ raga, listening: true, reading: sung, intonation })

/** The ladder as `label:STATE` strings, from the bottom up; the upper Sa is written `Sa'`. */
const picture = (blocks: ReturnType<typeof describeLadder>) =>
  blocks.map((block) => `${block.swara.label}${block.upperSa ? "'" : ''}:${block.state}`)
const marked = (blocks: ReturnType<typeof describeLadder>) => blocks.filter((block) => block.state !== LADDER_BLOCK.REST)

describe('describeLadder', () => {
  it('AC1: one block per allowed swara in rising order, then the upper Sa', () => {
    const labels = (raga: Raga) => describeLadder({ raga, listening: false, reading: null, intonation: null }).map((block) => block.swara.label)
    expect(labels(YAMAN)).toEqual(['Sa', 'Re', 'Ga', 'Ma♯', 'Pa', 'Dha', 'Ni', 'Sa'])
    expect(labels(TODI)).toEqual(['Sa', 'Re♭', 'Ga♭', 'Ma♯', 'Pa', 'Dha♭', 'Ni', 'Sa'])
  })

  it('AC1: only the last block is the upper Sa, and every block has its own key', () => {
    const blocks = describeLadder({ raga: YAMAN, listening: false, reading: null, intonation: null })
    expect(blocks.map((block) => block.upperSa)).toEqual([false, false, false, false, false, false, false, true])
    expect(new Set(blocks.map((block) => block.key)).size).toBe(blocks.length)
  })

  it('AC4: every block rests while paused or silent', () => {
    const paused = describeLadder({ raga: YAMAN, listening: false, reading: reading('G'), intonation: INTONATION.IN_TUNE })
    const silent = describeLadder({ raga: YAMAN, listening: true, reading: null, intonation: null })
    expect(marked(paused)).toEqual([])
    expect(marked(silent)).toEqual([])
  })

  it('AC5: an allowed swara in tune marks its block, and only that one', () => {
    expect(picture(marked(singing(YAMAN, INTONATION.IN_TUNE, reading('G', 4))))).toEqual(['Ga:IN_TUNE'])
  })

  it.each([
    [INTONATION.SLIGHTLY_OFF, 24, ARROW.DOWN],
    [INTONATION.SLIGHTLY_OFF, -24, ARROW.UP],
    [INTONATION.OFF, 44, ARROW.DOWN],
    [INTONATION.OFF, -44, ARROW.UP],
  ])('AC6: %s at %i cents is off pitch with an arrow %s', (intonation, cents, arrow) => {
    const [block, ...others] = marked(singing(YAMAN, intonation, reading('G', cents)))
    expect(others).toEqual([])
    expect(block).toMatchObject({ state: LADDER_BLOCK.OFF_PITCH, arrow })
    expect(block.swara.id).toBe('G')
  })

  it('AC7: a varjit swara gets a block at its place in rising order', () => {
    expect(picture(singing(YAMAN, INTONATION.OUT_OF_RAGA, reading('m')))).toEqual([
      'Sa:REST', 'Re:REST', 'Ga:REST', 'Ma:VARJIT', 'Ma♯:USE_INSTEAD', 'Pa:REST', 'Dha:REST', 'Ni:REST', "Sa':REST",
    ])
  })

  it('AC7: the varjit block is there in no other state', () => {
    const others = [
      describeLadder({ raga: YAMAN, listening: false, reading: reading('m'), intonation: INTONATION.OUT_OF_RAGA }),
      singing(YAMAN, INTONATION.IN_TUNE, reading('G')),
      singing(YAMAN, INTONATION.OFF, reading('G', 44)),
    ]
    others.forEach((blocks) => expect(blocks).toHaveLength(8))
  })

  it('AC8: the swara to use instead carries an arrow from the varjit block towards it', () => {
    const upwards = marked(singing(YAMAN, INTONATION.OUT_OF_RAGA, reading('m')))
    expect(upwards.map((block) => [block.swara.id, block.state, block.arrow])).toEqual([
      ['m', LADDER_BLOCK.VARJIT, null],
      ['M', LADDER_BLOCK.USE_INSTEAD, ARROW.UP],
    ])
    const downwards = marked(singing(TODI, INTONATION.OUT_OF_RAGA, reading('R')))
    expect(downwards.map((block) => [block.swara.id, block.state, block.arrow])).toEqual([
      ['r', LADDER_BLOCK.USE_INSTEAD, ARROW.DOWN],
      ['R', LADDER_BLOCK.VARJIT, null],
    ])
  })

  it('AC8: no block is "use instead" when the raga has no swara with that letter', () => {
    const noMa: Raga = { ...YAMAN, allowed: ['S', 'R', 'G', 'P', 'D'] }
    expect(picture(marked(singing(noMa, INTONATION.OUT_OF_RAGA, reading('m'))))).toEqual(['Ma:VARJIT'])
  })

  it('AC9: Sa in the taar saptak marks the upper Sa block, lower Sa the lower one', () => {
    expect(picture(marked(singing(YAMAN, INTONATION.IN_TUNE, reading('S', 0, 1))))).toEqual(["Sa':IN_TUNE"])
    expect(picture(marked(singing(YAMAN, INTONATION.IN_TUNE, reading('S', 0, 0))))).toEqual(['Sa:IN_TUNE'])
    expect(picture(marked(singing(YAMAN, INTONATION.IN_TUNE, reading('S', 0, -1))))).toEqual(['Sa:IN_TUNE'])
  })

  it('AC9: any other swara marks its one block in whichever saptak', () => {
    expect(picture(marked(singing(YAMAN, INTONATION.IN_TUNE, reading('G', 0, 1))))).toEqual(['Ga:IN_TUNE'])
    expect(picture(marked(singing(YAMAN, INTONATION.IN_TUNE, reading('G', 0, -1))))).toEqual(['Ga:IN_TUNE'])
  })

  it.each([
    [INTONATION.IN_TUNE, 'G', LADDER_BLOCK.IN_TUNE],
    [INTONATION.SLIGHTLY_OFF, 'G', LADDER_BLOCK.OFF_PITCH],
    [INTONATION.OFF, 'G', LADDER_BLOCK.OFF_PITCH],
    [INTONATION.OUT_OF_RAGA, 'm', LADDER_BLOCK.VARJIT],
  ] as const)('AC10: the meter state %s goes with a %s block of kind %s', (intonation, id, state) => {
    const sung = singing(YAMAN, intonation, reading(id, 20)).find((block) => block.swara.id === id)
    expect(sung?.state).toBe(state)
  })
})

describe('describeLadder: places (stable layout AC7)', () => {
  const places = (blocks: ReturnType<typeof describeLadder>) => blocks.filter((block) => block.state !== LADDER_BLOCK.VARJIT).map((block) => block.place)

  it('AC7 (stable layout): every block of the raga has a fixed place, 0 at the lower Sa up to 7 at the upper Sa, in every state', () => {
    const states = [
      describeLadder({ raga: YAMAN, listening: false, reading: null, intonation: null }),
      singing(YAMAN, INTONATION.IN_TUNE, reading('G')),
      singing(YAMAN, INTONATION.OFF, reading('G', 44)),
      singing(YAMAN, INTONATION.OUT_OF_RAGA, reading('m')),
      singing(TODI, INTONATION.OUT_OF_RAGA, reading('R')),
    ]
    states.forEach((blocks) => expect(places(blocks)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]))
  })

  it("AC7 (stable layout): the varjit block's place is the gap it sits beside: the number of the raga's blocks below it", () => {
    const gap = (raga: Raga, id: SwaraId) => singing(raga, INTONATION.OUT_OF_RAGA, reading(id)).find((block) => block.state === LADDER_BLOCK.VARJIT)?.place
    expect(gap(YAMAN, 'm')).toBe(3) // above Sa, Re and Ga
    expect(gap(YAMAN, 'n')).toBe(6) // between Dha and Ni
    expect(gap(TODI, 'R')).toBe(2) // between komal Re and komal Ga
  })
})

describe('isSungState', () => {
  it('AC11: the block being sung is the one in tune, off pitch or varjit', () => {
    const sung = Object.values(LADDER_BLOCK).filter(isSungState)
    expect(sung).toEqual([LADDER_BLOCK.IN_TUNE, LADDER_BLOCK.OFF_PITCH, LADDER_BLOCK.VARJIT])
  })
})
