import type { TanpuraMessage } from '../types'

/** How far a recording has been shifted to reach the singer's Sa: the message that says it and the number for its place. */
export interface Shift {
  message: TanpuraMessage
  /** The size of the shift, without a sign and with at most one decimal place. */
  semitones: number
}

interface Wording {
  one: TanpuraMessage
  many: TanpuraMessage
}

const UP: Wording = { one: 'upOneSemitone', many: 'upSemitones' }
const DOWN: Wording = { one: 'downOneSemitone', many: 'downSemitones' }

/** A signed shift in semitones as what to say. English has a singular, so exactly one has a message of its own. */
export function describeShift(semitones: number): Shift {
  const size = Math.round(Math.abs(semitones) * 10) / 10
  if (size === 0) return { message: 'asRecorded', semitones: 0 }
  const wording = semitones > 0 ? UP : DOWN
  return { message: size === 1 ? wording.one : wording.many, semitones: size }
}

/** The brightness as shown beside its slider: a whole number of decibels, with a plus sign above zero. */
export const brightnessText = (decibels: number): string => (decibels > 0 ? `+${decibels}` : `${decibels}`)
