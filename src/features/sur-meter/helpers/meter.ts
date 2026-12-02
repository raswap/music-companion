import { DEFAULT_THRESHOLDS, INTONATION, type Intonation, type SwaraReading } from '@/domain'

/** Everything the sur meter can be showing. Specified in docs/specs/sur-meter.md. */
export const METER_STATE = { PAUSED: 'paused', SILENT: 'silent', ...INTONATION } as const
export type MeterState = (typeof METER_STATE)[keyof typeof METER_STATE]

export interface MeterInput {
  listening: boolean
  reading: SwaraReading | null
  intonation: Intonation | null
}

export interface MeterView {
  state: MeterState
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
  const clamped = Math.max(-SCALE_CENTS, Math.min(SCALE_CENTS, cents))
  return (clamped / SCALE_CENTS) * QUARTER_TURN
}

/** Half-width of the in-tune zone, on the needle's scale. */
export const IN_TUNE_ZONE_DEGREES = needleDegrees(DEFAULT_THRESHOLDS.inTune)

function centsText(cents: number): string {
  const whole = Math.round(cents)
  if (whole > 0) return `+${whole}¢`
  return `${whole === 0 ? 0 : whole}¢` // never "-0¢"
}

const NOT_MEASURED = { cents: null, needle: null, hint: null }

/** What the meter shows when there is no swara to describe. */
const IDLE = {
  [METER_STATE.PAUSED]: { state: METER_STATE.PAUSED, pill: 'Paused', status: 'Paused', ...NOT_MEASURED },
  [METER_STATE.SILENT]: { state: METER_STATE.SILENT, pill: 'Listening', status: 'Listening', ...NOT_MEASURED },
} satisfies Record<string, MeterView>

/** Which side of the exact pitch the singer is on, and how to say it. */
const SIDE = {
  SHARP: { name: 'Sharp', move: 'down' },
  FLAT: { name: 'Flat', move: 'up' },
} as const
type Side = (typeof SIDE)[keyof typeof SIDE]

interface Wording {
  /** Whether the deviation is shown as a cents value and a needle. */
  measured: boolean
  pill: (side: Side) => string
  hint: (side: Side, label: string) => string | null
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

  const side = reading.cents > 0 ? SIDE.SHARP : SIDE.FLAT
  const wording = WORDING[intonation]
  const pill = wording.pill(side)
  return {
    state: intonation,
    pill,
    status: `${reading.swara.name}, ${pill.toLowerCase()}`,
    cents: wording.measured ? centsText(reading.cents) : null,
    needle: wording.measured ? needleDegrees(reading.cents) : null,
    hint: wording.hint(side, reading.swara.label),
  }
}
