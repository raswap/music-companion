/** Everything the tanpura can be doing. Specified in docs/specs/tanpura.md. */
export const TANPURA_STATE = {
  STOPPED: 'STOPPED',
  LOADING: 'LOADING',
  RECORDING: 'RECORDING',
  SYNTHESIZED: 'SYNTHESIZED',
  FAILED: 'FAILED',
} as const
export type TanpuraState = (typeof TANPURA_STATE)[keyof typeof TANPURA_STATE]
