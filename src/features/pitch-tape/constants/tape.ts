/** What a grid line on the pitch tape stands for. Specified in docs/specs/pitch-tape.md. */
export const GRID_LINE = {
  SA: 'SA',
  ALLOWED: 'ALLOWED',
} as const
export type GridLineKind = (typeof GRID_LINE)[keyof typeof GRID_LINE]
