import { sortBy } from 'es-toolkit'
import { INTONATION, type Intonation } from '@/constants'
import { SWARA_BY_ID, swaraToUseInstead, type Raga, type SwaraReading } from '@/domain'
import { ARROW, LADDER_BLOCK, type Arrow, type LadderBlockState } from '../constants/ladder'

type Swara = SwaraReading['swara']

export interface LadderInput {
  raga: Raga
  listening: boolean
  reading: SwaraReading | null
  intonation: Intonation | null
}

export interface LadderBlock {
  /** Unique within one ladder. */
  key: string
  swara: Swara
  /** True for the Sa an octave above, which ends the ladder. */
  upperSa: boolean
  state: LadderBlockState
  /** Which way this block tells the singer to move; null for none. */
  arrow: Arrow | null
  /**
   * Where the block sits. For one of the raga's own blocks, its fixed
   * place from 0 at the lower Sa. For a varjit block, the gap it sits
   * beside: the number of the raga's blocks below it.
   */
  place: number
}

/** The sign drawn for each arrow. */
export const ARROW_GLYPH: Record<Arrow, string> = {
  [ARROW.UP]: '↑',
  [ARROW.DOWN]: '↓',
}

const SUNG: Record<LadderBlockState, boolean> = {
  [LADDER_BLOCK.REST]: false,
  [LADDER_BLOCK.IN_TUNE]: true,
  [LADDER_BLOCK.OFF_PITCH]: true,
  [LADDER_BLOCK.VARJIT]: true,
  [LADDER_BLOCK.USE_INSTEAD]: false,
}

/** Whether a block in this state is the swara being sung, not one at rest or one pointed at. */
export const isSungState = (state: LadderBlockState): boolean => SUNG[state]

const CENTS_PER_OCTAVE = 1200
const TAAR = 1

const resting = (swara: Swara, upperSa = false): LadderBlock => ({
  key: upperSa ? `${swara.id}-upper` : swara.id,
  swara,
  upperSa,
  state: LADDER_BLOCK.REST,
  arrow: null,
  place: 0,
})

/** Where a block sits on the ladder, in cents above the lower Sa. */
const height = (block: LadderBlock) => (block.upperSa ? CENTS_PER_OCTAVE : block.swara.cents)

/** The block a reading belongs to: Sa in the taar saptak or above is the upper Sa. */
const isSung = (reading: SwaraReading) => (block: LadderBlock) =>
  block.swara.id === reading.swara.id && block.upperSa === (reading.swara.id === SWARA_BY_ID.S.id && reading.octave >= TAAR)

/**
 * A copy of `blocks` in which those matching `which` take on `change`.
 * Time: O(n) in the blocks. Space: O(n) for the copy.
 */
const mark = (blocks: LadderBlock[], which: (block: LadderBlock) => boolean, change: Partial<LadderBlock>) =>
  blocks.map((block) => (which(block) ? { ...block, ...change } : block))

const inTune = (blocks: LadderBlock[], reading: SwaraReading) => mark(blocks, isSung(reading), { state: LADDER_BLOCK.IN_TUNE })

/** Sharp points down and flat points up: the way back to the swara. */
const offPitch = (blocks: LadderBlock[], reading: SwaraReading) =>
  mark(blocks, isSung(reading), { state: LADDER_BLOCK.OFF_PITCH, arrow: reading.cents > 0 ? ARROW.DOWN : ARROW.UP })

/**
 * Adds a block for the varjit swara and points the one to sing instead, if the raga has one, away from it.
 * Time: O(n log n) in the blocks, for the sort. Space: O(n).
 */
function varjit(blocks: LadderBlock[], reading: SwaraReading, raga: Raga) {
  const sung = reading.swara
  const instead = swaraToUseInstead(raga, sung.id)
  const pointed = mark(blocks, (block) => block.swara.id === instead && !block.upperSa, {
    state: LADDER_BLOCK.USE_INSTEAD,
    arrow: instead && SWARA_BY_ID[instead].cents > sung.cents ? ARROW.UP : ARROW.DOWN,
  })
  const below = pointed.filter((block) => height(block) < sung.cents).length
  return sortBy([...pointed, { ...resting(sung), state: LADDER_BLOCK.VARJIT, place: below }], [height])
}

/** One entry per intonation, so the ladder cannot disagree with the sur meter. */
const MARKED: Record<Intonation, (blocks: LadderBlock[], reading: SwaraReading, raga: Raga) => LadderBlock[]> = {
  [INTONATION.IN_TUNE]: inTune,
  [INTONATION.SLIGHTLY_OFF]: offPitch,
  [INTONATION.OFF]: offPitch,
  [INTONATION.OUT_OF_RAGA]: varjit,
}

/**
 * The ladder's blocks from the lower Sa up, marked for what is being sung.
 * Time: O(n log n) in the raga's allowed swaras, for the sort; n is at most twelve. Space: O(n).
 */
export function describeLadder({ raga, listening, reading, intonation }: LadderInput): LadderBlock[] {
  const scale = sortBy(
    raga.allowed.map((id) => resting(SWARA_BY_ID[id])),
    [height],
  )
  const blocks = [...scale, resting(SWARA_BY_ID.S, true)].map((block, place) => ({ ...block, place }))
  if (!listening || !reading || !intonation) return blocks
  return MARKED[intonation](blocks, reading, raga)
}
