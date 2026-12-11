/** What the Sa control hears, for the button that sets the Sa from the voice. Specified in docs/specs/sa.md. */
export const VOICE = {
  /** Not listening, or silence. */
  SILENT: 'SILENT',
  /** A pitch the note and octave can show: C2 to B4. */
  IN_RANGE: 'IN_RANGE',
  OUT_OF_RANGE: 'OUT_OF_RANGE',
} as const
export type Voice = (typeof VOICE)[keyof typeof VOICE]
