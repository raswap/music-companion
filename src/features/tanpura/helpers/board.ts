import { SWARA_BY_ID, type SwaraReading } from '@/domain'
import type { FirstString } from '../types'

/** One string on the board. */
export interface BoardString {
  /** Its place in the order the strings are plucked, from 0. */
  place: number
  swara: SwaraReading['swara']
  /** The last string: Sa an octave below the two in the middle. */
  low: boolean
}

const SA = SWARA_BY_ID.S

/** The board's four strings in the order they are plucked: the first string, Sa, Sa and the low Sa. */
export const boardStrings = (firstString: FirstString): BoardString[] => [
  { place: 0, swara: SWARA_BY_ID[firstString], low: false },
  { place: 1, swara: SA, low: false },
  { place: 2, swara: SA, low: false },
  { place: 3, swara: SA, low: true },
]
