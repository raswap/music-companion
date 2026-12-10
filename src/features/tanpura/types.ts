/** Types shared by the tanpura feature's services, helpers, hooks and components. */

import type { MessageName } from '@/services/i18n'

/** The name of a message in the `tanpura` group of the locale files. */
export type TanpuraMessage = MessageName<'tanpura'>

export type FirstString = 'P' | 'm' | 'N'

export interface TanpuraSample {
  url: string
  /** Frequency of madhya Sa as recorded in the sample, measured, not nominal. */
  saHz: number
  /** The name a development recording goes by, from its file. A recording that ships with the app has a message instead. */
  label?: string
  /** The message that names a recording that ships with the app. A development recording has none. */
  name?: TanpuraMessage
  /** Recordings of one instrument in several keys share a set id. */
  set?: string
  setLabel?: string
  /** Which string the first (leftmost) string is tuned to in this recording. */
  firstString?: FirstString
}

export interface TanpuraOptions {
  saHz: number
  firstString: FirstString
  /** 0..1 */
  volume: number
  /** Optional recorded loop; synth fallback is used when absent or failing to load. */
  sample?: TanpuraSample
  /** Crossfade length in seconds for sample looping. */
  crossfadeSeconds?: number
  /** High-shelf gain in dB above 2.5 kHz, -18..+6. 0 is flat. */
  brightness?: number
}

/** One way of producing the drone. The player treats every voice the same. */
export interface Voice {
  /** Which playback path this voice is, for display. */
  readonly kind: 'sample' | 'synth'
  output: AudioNode
  start(): void
  stop(): void
}

export interface TanpuraSettings {
  firstString: FirstString
  volume: number
  /** High-shelf tone control in dB, 0 = as recorded. */
  brightness: number
  /**
   * Which recording to use: a sample url for one recording across all keys
   * (consistent timbre, up to six semitones of pitch shift), `set:<id>` for
   * the nearest key within a multi-key set of one instrument, or 'auto' to
   * pick the nearest recording of any kind.
   */
  instrument: string
}

/** Dropdown entries: one per multi-key set, then each standalone recording. */
export interface InstrumentOption {
  value: string
  /** What to show when there is no message: a development recording's own name. */
  label: string
  /** The message to show in place of the label, when there is one. */
  name?: TanpuraMessage
}

export interface ActiveSample {
  label: string
  /** The message to show in place of the label, when there is one. */
  name?: TanpuraMessage
  /** Signed shift in semitones applied to the recording, after octave folding. */
  shiftSemitones: number
}
