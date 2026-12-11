/** Why the app could not listen. Specified in docs/specs/microphone.md, AC1. */
export const MIC_PROBLEM = {
  /** The singer, or the browser's settings, refused the microphone. */
  BLOCKED: 'BLOCKED',
  NOT_FOUND: 'NOT_FOUND',
  /** Another app holds the microphone, or the device could not be opened. */
  IN_USE: 'IN_USE',
  /** The page was not opened over https, where browsers withhold the microphone. */
  NOT_SECURE: 'NOT_SECURE',
  /** The browser lacks what capturing needs. */
  CANNOT_CAPTURE: 'CANNOT_CAPTURE',
  OTHER: 'OTHER',
} as const
export type MicProblem = (typeof MIC_PROBLEM)[keyof typeof MIC_PROBLEM]
