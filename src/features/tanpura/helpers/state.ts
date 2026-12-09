import { TANPURA_STATE, type TanpuraState } from '../constants/tanpura'
import type { Voice } from '../types'

const STATE_OF_VOICE: Record<Voice['kind'], TanpuraState> = {
  sample: TANPURA_STATE.RECORDING,
  synth: TANPURA_STATE.SYNTHESIZED,
}

const PLAYING: ReadonlySet<TanpuraState> = new Set([TANPURA_STATE.RECORDING, TANPURA_STATE.SYNTHESIZED])

/** The state a finished start leaves the tanpura in: by the voice that sounds, or stopped when none does. */
export const stateOfVoice = (kind: Voice['kind'] | null): TanpuraState =>
  kind ? STATE_OF_VOICE[kind] : TANPURA_STATE.STOPPED

/** Whether the drone is sounding in this state. */
export const isPlaying = (state: TanpuraState): boolean => PLAYING.has(state)
