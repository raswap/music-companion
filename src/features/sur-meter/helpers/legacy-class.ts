import { INTONATION, type Intonation } from '@/constants'

/** Class names the pre-kit stylesheet expects. Goes away with SwaraDisplay and CentsMeter. */
const LEGACY_CLASS: Record<Intonation, string> = {
  [INTONATION.IN_TUNE]: 'in-tune',
  [INTONATION.SLIGHTLY_OFF]: 'slightly-off',
  [INTONATION.OFF]: 'off',
  [INTONATION.OUT_OF_RAGA]: 'out-of-raga',
}

export const legacyClass = (intonation: Intonation | null): string => (intonation ? LEGACY_CLASS[intonation] : 'silent')
