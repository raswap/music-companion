/** What a block on the ladder is showing. Specified in docs/specs/sargam-ladder.md. */
export const LADDER_BLOCK = {
  REST: 'REST',
  IN_TUNE: 'IN_TUNE',
  OFF_PITCH: 'OFF_PITCH',
  VARJIT: 'VARJIT',
  USE_INSTEAD: 'USE_INSTEAD',
} as const
export type LadderBlockState = (typeof LADDER_BLOCK)[keyof typeof LADDER_BLOCK]

/** Which way a block tells the singer to move. */
export const ARROW = {
  UP: 'UP',
  DOWN: 'DOWN',
} as const
export type Arrow = (typeof ARROW)[keyof typeof ARROW]
