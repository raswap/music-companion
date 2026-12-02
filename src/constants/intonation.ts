/** How a sung swara sits against the raga and its exact pitch. */
export const INTONATION = {
  IN_TUNE: 'IN_TUNE',
  SLIGHTLY_OFF: 'SLIGHTLY_OFF',
  OFF: 'OFF',
  OUT_OF_RAGA: 'OUT_OF_RAGA',
} as const
export type Intonation = (typeof INTONATION)[keyof typeof INTONATION]
