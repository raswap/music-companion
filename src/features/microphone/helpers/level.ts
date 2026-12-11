import { clamp } from 'es-toolkit'
import type { MicrophoneMessage } from '../types'

/** The level at which the bar is empty, in decibels below full scale. */
const EMPTY_DB = -60
/** Below this nothing worth hearing is arriving: the room's hum, or a muted or wrong input. */
const QUIET_DB = -50

/** What the level meter shows. Specified in docs/specs/microphone.md, AC3 to AC5. */
export interface LevelView {
  /** How much of the bar is filled, from 0 to 1, even in decibels. */
  fill: number
  /** The same as a whole number from 0 to 100, for assistive technology. */
  percent: number
  quiet: boolean
  /** The message beside the bar: that sound is arriving, or that none is. */
  word: MicrophoneMessage
}

/** The meter for an input level given as its root mean square, from 0 to 1. */
export function describeLevel(level: number): LevelView {
  const decibels = level > 0 ? 20 * Math.log10(level) : -Infinity
  const fill = clamp((decibels - EMPTY_DB) / -EMPTY_DB, 0, 1)
  const quiet = decibels < QUIET_DB
  return { fill, percent: Math.round(fill * 100), quiet, word: quiet ? 'noInput' : 'micLevel' }
}
