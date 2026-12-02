import { clamp } from 'es-toolkit'
import { INTONATION, type Intonation } from '@/constants'
import { DEFAULT_THRESHOLDS, type SwaraReading } from '@/domain'
import { METER_STATE, SIDE, type MeterState, type Side } from '../constants/meter'

export interface MeterInput {
  listening: boolean
  reading: SwaraReading | null
  intonation: Intonation | null
}

export interface MeterView {
  state: MeterState
  /** The reading whose swara is shown; null when paused or silent. */
  reading: SwaraReading | null
  /** Text of the status pill. */
  pill: string
  /** The deviation as text, for example "+4¢"; null when it is not shown. */
  cents: string | null
  /** Needle rotation in degrees, 0 pointing straight up; null when there is no needle. */
  needle: number | null
  /** Advice under the dial; null when there is none. */
  hint: string | null
  /** What a screen reader hears: the swara and the state, never the cents value. */
  status: string
}

/** A deviation of this many cents turns the needle a quarter turn. */
const SCALE_CENTS = 50
const QUARTER_TURN = 90

/** Needle rotation for a deviation in cents, held at a quarter turn either way. */
export function needleDegrees(cents: number): number {
  return (clamp(cents, -SCALE_CENTS, SCALE_CENTS) / SCALE_CENTS) * QUARTER_TURN
}

/** Half-width of the in-tune zone, on the needle's scale. */
export const IN_TUNE_ZONE_DEGREES = needleDegrees(DEFAULT_THRESHOLDS.inTune)

function centsText(cents: number): string {
  const whole = Math.round(cents)
  if (whole > 0) return `+${whole}¢`
  return `${whole === 0 ? 0 : whole}¢` // never "-0¢"
}

const NOTHING_SUNG = { reading: null, cents: null, needle: null, hint: null }

/** What the meter shows when there is no swara to describe. */
const IDLE = {
  [METER_STATE.PAUSED]: { state: METER_STATE.PAUSED, pill: 'Paused', status: 'Paused', ...NOTHING_SUNG },
  [METER_STATE.SILENT]: { state: METER_STATE.SILENT, pill: 'Listening', status: 'Listening', ...NOTHING_SUNG },
} satisfies Record<string, MeterView>

/** How each side is named, and which way to move from it. */
const SIDE_WORDING: Record<Side, { name: string; move: string }> = {
  [SIDE.SHARP]: { name: 'Sharp', move: 'down' },
  [SIDE.FLAT]: { name: 'Flat', move: 'up' },
}
type SideWording = (typeof SIDE_WORDING)[Side]

interface Wording {
  /** Whether the deviation is shown as a cents value and a needle. */
  measured: boolean
  pill: (side: SideWording) => string
  hint: (side: SideWording, label: string) => string | null
}

/** One entry per intonation; a missing one is a compile error. */
const WORDING: Record<Intonation, Wording> = {
  [INTONATION.IN_TUNE]: { measured: true, pill: () => 'In tune', hint: () => null },
  [INTONATION.SLIGHTLY_OFF]: {
    measured: true,
    pill: (side) => `Slightly ${side.name.toLowerCase()}`,
    hint: (side, label) => `Ease ${side.move} a little to settle on ${label}.`,
  },
  [INTONATION.OFF]: {
    measured: true,
    pill: (side) => side.name,
    hint: (side, label) => `Come ${side.move} to ${label}.`,
  },
  [INTONATION.OUT_OF_RAGA]: { measured: false, pill: () => 'Out of raga', hint: () => null },
}

/** Turns what the app hears into what the sur meter shows. */
export function describeMeter({ listening, reading, intonation }: MeterInput): MeterView {
  if (!listening) return IDLE[METER_STATE.PAUSED]
  if (!reading || !intonation) return IDLE[METER_STATE.SILENT]

  const side = SIDE_WORDING[reading.cents > 0 ? SIDE.SHARP : SIDE.FLAT]
  const wording = WORDING[intonation]
  const pill = wording.pill(side)
  return {
    state: intonation,
    reading,
    pill,
    status: `${reading.swara.name}, ${pill.toLowerCase()}`,
    cents: wording.measured ? centsText(reading.cents) : null,
    needle: wording.measured ? needleDegrees(reading.cents) : null,
    hint: wording.hint(side, reading.swara.label),
  }
}
