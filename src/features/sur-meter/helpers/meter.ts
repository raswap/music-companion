import { DEFAULT_THRESHOLDS, type Intonation, type SwaraReading } from '@/domain'

/** Everything the sur meter can be showing. Specified in docs/specs/sur-meter.md. */
export type MeterState = 'paused' | 'silent' | Intonation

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

/** Turns what the app hears into what the sur meter shows. */
export function describeMeter({ listening, reading, intonation }: MeterInput): MeterView {
  const none = { cents: null, needle: null, hint: null }
  if (!listening) return { state: 'paused', pill: 'Paused', status: 'Paused', ...none }
  if (!reading || !intonation) return { state: 'silent', pill: 'Listening', status: 'Listening', ...none }

  const { label, name } = reading.swara
  const sharp = reading.cents > 0
  const withStatus = (pill: string) => ({ pill, status: `${name}, ${pill.toLowerCase()}` })
  const measured = { cents: centsText(reading.cents), needle: needleDegrees(reading.cents) }

  switch (intonation) {
    case 'out-of-raga':
      return { state: intonation, ...withStatus('Out of raga'), ...none }
    case 'in-tune':
      return { state: intonation, ...withStatus('In tune'), ...measured, hint: null }
    case 'slightly-off':
      return {
        state: intonation,
        ...withStatus(sharp ? 'Slightly sharp' : 'Slightly flat'),
        ...measured,
        hint: `Ease ${sharp ? 'down' : 'up'} a little to settle on ${label}.`,
      }
    case 'off':
      return {
        state: intonation,
        ...withStatus(sharp ? 'Sharp' : 'Flat'),
        ...measured,
        hint: `Come ${sharp ? 'down' : 'up'} to ${label}.`,
      }
  }
}
