/** The part of the day a raga is traditionally sung in. */
export const RAGA_TIME = {
  LATE_MORNING: 'LATE_MORNING',
  EVENING: 'EVENING',
} as const
export type RagaTime = (typeof RAGA_TIME)[keyof typeof RAGA_TIME]
