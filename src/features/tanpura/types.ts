/** Types shared by the tanpura feature's services, helpers, hooks and components. */

export type FirstString = 'P' | 'm' | 'N'

export interface TanpuraSample {
  url: string
  /** Frequency of madhya Sa as recorded in the sample, measured, not nominal. */
  saHz: number
  /** Short label for the UI, e.g. "C#3 acoustic". */
  label?: string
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
