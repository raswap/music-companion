import { SWARA_BY_ID } from '@/domain'
import { TANPURA_STATE, type TanpuraState } from '../constants/tanpura'
import type { ActiveSample, FirstString, TanpuraMessage, TanpuraSample, TanpuraSettings } from '../types'
import { AUTO_INSTRUMENT, instrumentOptions } from './instruments'
import { describeShift, type Shift } from './shift'
import { isPlaying } from './state'

/**
 * What the tanpura shows for a state, with its text as the names of
 * messages; the tanpura's hook turns them into words. Specified in
 * docs/specs/tanpura.md.
 */
export interface TanpuraView {
  /** The message on the button: what pressing it will do, or that the recording is loading. */
  button: TanpuraMessage
  loading: boolean
  playing: boolean
  /** The recording that plays and how far it is shifted; null unless a recording plays. */
  recording: { name: TanpuraMessage | null; label: string; shift: Shift } | null
  /** Whether the synthesized drone plays in a recording's place. */
  synthesized: boolean
  /** Why the drone could not start; null unless it could not. `reason` is the browser's own words, or empty. */
  failure: { message: TanpuraMessage; reason: string } | null
}

const BUTTON: Record<TanpuraState, TanpuraMessage> = {
  [TANPURA_STATE.STOPPED]: 'play',
  [TANPURA_STATE.LOADING]: 'loading',
  [TANPURA_STATE.RECORDING]: 'stop',
  [TANPURA_STATE.SYNTHESIZED]: 'stop',
  [TANPURA_STATE.FAILED]: 'play',
}

export function describeTanpura(state: TanpuraState, sample: ActiveSample | null, error: string | null): TanpuraView {
  return {
    button: BUTTON[state],
    loading: state === TANPURA_STATE.LOADING,
    playing: isPlaying(state),
    recording:
      state === TANPURA_STATE.RECORDING && sample
        ? { name: sample.name ?? null, label: sample.label, shift: describeShift(sample.shiftSemitones) }
        : null,
    synthesized: state === TANPURA_STATE.SYNTHESIZED,
    failure: state === TANPURA_STATE.FAILED ? { message: error ? 'couldNotStartBecause' : 'couldNotStart', reason: error ?? '' } : null,
  }
}

/** The first string's three choices, each with its swara; the tanpura's hook writes it in the script of the language. */
export const FIRST_STRING_CHOICES = (['P', 'm', 'N'] as const).map((id: FirstString) => ({ id, swara: SWARA_BY_ID[id] }))

/**
 * The recording shown as chosen: the saved choice while it is on the list, "auto" once it is not.
 * Time: O(n) in the samples. Space: O(n).
 */
export const chosenRecording = (instrument: string, samples: readonly TanpuraSample[]): string =>
  instrumentOptions(samples).some((option) => option.value === instrument) ? instrument : AUTO_INSTRUMENT

/** One handler per setting: each hands on the settings with that one value replaced. */
export const settingSetters = (settings: TanpuraSettings, onChange: (settings: TanpuraSettings) => void) => ({
  firstString: (firstString: FirstString) => onChange({ ...settings, firstString }),
  volume: (volume: number) => onChange({ ...settings, volume }),
  brightness: (brightness: number) => onChange({ ...settings, brightness }),
  instrument: (instrument: string) => onChange({ ...settings, instrument }),
})
