import { INTONATION } from '@/constants'

/** Everything the sur meter can be showing. Specified in docs/specs/sur-meter.md. */
export const METER_STATE = {
  PAUSED: 'PAUSED',
  SILENT: 'SILENT',
  ...INTONATION,
} as const
export type MeterState = (typeof METER_STATE)[keyof typeof METER_STATE]

/** Which side of the exact pitch the singer is on. */
export const SIDE = {
  SHARP: 'SHARP',
  FLAT: 'FLAT',
} as const
export type Side = (typeof SIDE)[keyof typeof SIDE]
