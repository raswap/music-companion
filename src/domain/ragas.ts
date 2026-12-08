import { INTONATION, RAGA_TIME, type Intonation, type RagaTime } from '@/constants'
import type { MusicMessage } from './names'
import { SWARA_BY_ID, type SwaraId, type SwaraReading } from './swaras'

export interface Raga {
  id: string
  name: string
  thaat: string
  time: RagaTime
  /** Swaras permitted in the raga. Anything else is varjit (forbidden). */
  allowed: readonly SwaraId[]
  /** Ascending pattern. A trailing apostrophe convention is not used; octaves are implied. */
  aroha: readonly SwaraId[]
  avaroha: readonly SwaraId[]
  vadi: SwaraId
  samvadi: SwaraId
  /** The messages that say what the raga is called, its thaat and a short teaching note. */
  words: { name: MusicMessage; thaat: MusicMessage; description: MusicMessage }
  /** Short teaching note shown in the UI. */
  description: string
  /** Corrective hints keyed by the forbidden swara that was sung. */
  hints: Partial<Record<SwaraId, string>>
}

export const YAMAN: Raga = {
  id: 'yaman',
  name: 'Yaman',
  thaat: 'Kalyan',
  time: RAGA_TIME.EVENING,
  allowed: ['S', 'R', 'G', 'M', 'P', 'D', 'N'],
  aroha: ['N', 'R', 'G', 'M', 'D', 'N', 'S'],
  avaroha: ['S', 'N', 'D', 'P', 'M', 'G', 'R', 'S'],
  vadi: 'G',
  samvadi: 'N',
  words: { name: 'yaman', thaat: 'kalyanThaat', description: 'yamanDescription' },
  description: 'All shuddh swaras with tivra Ma. Sampoorna, evening raga of the Kalyan thaat.',
  hints: {
    m: 'Shuddh Ma is varjit in Yaman. Use tivra Ma (Ma♯).',
    r: 'Komal Re is varjit in Yaman. Use shuddh Re.',
    g: 'Komal Ga is varjit in Yaman. Use shuddh Ga.',
    d: 'Komal Dha is varjit in Yaman. Use shuddh Dha.',
    n: 'Komal Ni is varjit in Yaman. Use shuddh Ni.',
  },
}

export const TODI: Raga = {
  id: 'todi',
  name: 'Todi',
  thaat: 'Todi',
  time: RAGA_TIME.LATE_MORNING,
  allowed: ['S', 'r', 'g', 'M', 'P', 'd', 'N'],
  aroha: ['S', 'r', 'g', 'M', 'd', 'N', 'S'],
  avaroha: ['S', 'N', 'd', 'P', 'M', 'g', 'r', 'S'],
  vadi: 'd',
  samvadi: 'g',
  words: { name: 'todi', thaat: 'todiThaat', description: 'todiDescription' },
  description:
    'Komal Re, Ga and Dha with tivra Ma and shuddh Ni. Late-morning raga of the Todi thaat (Miyan ki Todi).',
  hints: {
    R: 'Shuddh Re is varjit in Todi. Use komal Re (Re♭).',
    G: 'Shuddh Ga is varjit in Todi. Use komal Ga (Ga♭).',
    m: 'Shuddh Ma is varjit in Todi. Use tivra Ma (Ma♯).',
    D: 'Shuddh Dha is varjit in Todi. Use komal Dha (Dha♭).',
    n: 'Komal Ni is varjit in Todi. Use shuddh Ni.',
  },
}

export const RAGAS: readonly Raga[] = [YAMAN, TODI]

/** Time: O(r) in the number of ragas. Space: O(1). */
export function ragaById(id: string): Raga | undefined {
  return RAGAS.find((r) => r.id === id)
}

export function isAllowed(raga: Raga, swara: SwaraId): boolean {
  return raga.allowed.includes(swara)
}

/**
 * The swara to sing instead of one the raga does not allow: the allowed
 * swara with the same letter (tivra Ma for shuddh Ma in Yaman). Null when
 * the raga has no swara with that letter, or allows `swara` as it is.
 * Time: O(n) in the raga's allowed swaras, at most twelve. Space: O(1).
 */
export function swaraToUseInstead(raga: Raga, swara: SwaraId): SwaraId | null {
  if (isAllowed(raga, swara)) return null
  const { devanagari: letter } = SWARA_BY_ID[swara]
  return raga.allowed.find((allowed) => SWARA_BY_ID[allowed].devanagari === letter) ?? null
}

export interface IntonationThresholds {
  /** |cents| at or below this is "in tune" (green). */
  inTune: number
  /** |cents| at or below this is "slightly off" (amber); beyond is "off". */
  slightlyOff: number
}

export const DEFAULT_THRESHOLDS: IntonationThresholds = { inTune: 15, slightlyOff: 35 }

export function classify(
  raga: Raga,
  reading: SwaraReading,
  thresholds: IntonationThresholds = DEFAULT_THRESHOLDS,
): Intonation {
  if (!isAllowed(raga, reading.swara.id)) return INTONATION.OUT_OF_RAGA
  const deviation = Math.abs(reading.cents)
  if (deviation <= thresholds.inTune) return INTONATION.IN_TUNE
  if (deviation <= thresholds.slightlyOff) return INTONATION.SLIGHTLY_OFF
  return INTONATION.OFF
}
