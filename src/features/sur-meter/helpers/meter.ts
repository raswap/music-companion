import { clamp } from 'es-toolkit'
import { INTONATION, type Intonation } from '@/constants'
import { DEFAULT_THRESHOLDS, type SwaraReading } from '@/domain'
import type { MessageName } from '@/services/i18n'
import { METER_STATE, SIDE, type MeterState, type Side } from '../constants/meter'

export interface MeterInput {
  listening: boolean
  reading: SwaraReading | null
  intonation: Intonation | null
}

/** The name of one of the sur meter's messages in the locale files. */
export type MeterMessage = MessageName<'surMeter'>

export interface MeterView {
  state: MeterState
  /** The reading whose swara is shown; null when paused or silent. */
  reading: SwaraReading | null
  /** The message for the status pill. */
  pill: MeterMessage
  /** The deviation as text, for example "+4¢"; null when it is not shown. */
  cents: string | null
  /** Needle rotation in degrees, 0 pointing straight up; null when there is no needle. */
  needle: number | null
  /** The message of advice under the dial, with a place for the swara; null when there is none. */
  hint: MeterMessage | null
  /** The frequency in hertz to one decimal place, for example "173.2"; null with no reading. */
  hertz: string | null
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

const NOTHING_SUNG = { reading: null, cents: null, needle: null, hint: null, hertz: null }

/** What the meter shows when there is no swara to describe. */
const IDLE = {
  [METER_STATE.PAUSED]: { state: METER_STATE.PAUSED, pill: 'paused', ...NOTHING_SUNG },
  [METER_STATE.SILENT]: { state: METER_STATE.SILENT, pill: 'listening', ...NOTHING_SUNG },
} satisfies Record<string, MeterView>

interface Wording {
  /** Whether the deviation is shown as a cents value and a needle. */
  measured: boolean
  /** The pill's message on each side of the exact pitch. */
  pill: Record<Side, MeterMessage>
  /** The hint's message on each side; null for no hint. */
  hint: Record<Side, MeterMessage> | null
}

const same = (message: MeterMessage): Record<Side, MeterMessage> => ({ [SIDE.SHARP]: message, [SIDE.FLAT]: message })

/** One entry per intonation; a missing one is a compile error. */
const WORDING: Record<Intonation, Wording> = {
  [INTONATION.IN_TUNE]: { measured: true, pill: same('inTune'), hint: null },
  [INTONATION.SLIGHTLY_OFF]: {
    measured: true,
    pill: { [SIDE.SHARP]: 'slightlySharp', [SIDE.FLAT]: 'slightlyFlat' },
    hint: { [SIDE.SHARP]: 'easeDown', [SIDE.FLAT]: 'easeUp' },
  },
  [INTONATION.OFF]: {
    measured: true,
    pill: { [SIDE.SHARP]: 'sharp', [SIDE.FLAT]: 'flat' },
    hint: { [SIDE.SHARP]: 'comeDown', [SIDE.FLAT]: 'comeUp' },
  },
  [INTONATION.OUT_OF_RAGA]: { measured: false, pill: same('outOfRaga'), hint: null },
}

/**
 * Turns what the app hears into what the sur meter shows. Text is given
 * as the names of messages; the component's hook turns them into words.
 */
export function describeMeter({ listening, reading, intonation }: MeterInput): MeterView {
  if (!listening) return IDLE[METER_STATE.PAUSED]
  if (!reading || !intonation) return IDLE[METER_STATE.SILENT]

  const side = reading.cents > 0 ? SIDE.SHARP : SIDE.FLAT
  const wording = WORDING[intonation]
  return {
    state: intonation,
    reading,
    pill: wording.pill[side],
    cents: wording.measured ? centsText(reading.cents) : null,
    needle: wording.measured ? needleDegrees(reading.cents) : null,
    hint: wording.hint?.[side] ?? null,
    hertz: reading.frequency.toFixed(1),
  }
}
