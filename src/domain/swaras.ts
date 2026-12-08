/**
 * Swara definitions and frequency <-> swara mapping.
 *
 * All pitch maths is relative to the singer's chosen Sa, using just-intonation
 * ratios. The ratio table is the single source of truth and can be tuned later
 * (for example to a 22-shruti model) without touching the rest of the app.
 */

import { keyBy } from 'es-toolkit'

/** Single-letter swara ids. Lower case = komal (flat), upper case = shuddh, M = tivra Ma. */
export type SwaraId = 'S' | 'r' | 'R' | 'g' | 'G' | 'm' | 'M' | 'P' | 'd' | 'D' | 'n' | 'N'

/** Shuddh is the natural position; komal is lowered, tivra (only Ma) raised. */
export type SwaraForm = 'shuddh' | 'komal' | 'tivra'

export interface Swara {
  id: SwaraId
  form: SwaraForm
  /** Full name, e.g. "komal Re", "tivra Ma". */
  name: string
  /** Display label used in the UI, e.g. "Re♭", "Ma♯". */
  label: string
  /**
   * The letter in Devanagari, the same for every form of a swara. Bhatkhande
   * notation marks komal with a line below and tivra with a stroke above;
   * the UI draws those from `form`.
   */
  devanagari: string
  /** Just-intonation ratio relative to Sa as [numerator, denominator]. */
  ratio: readonly [number, number]
  /** Position above Sa in cents, derived from `ratio`. */
  cents: number
}

const CENTS_PER_OCTAVE = 1200

function formOf(id: SwaraId): SwaraForm {
  if (id === 'M') return 'tivra'
  return id === 'm' || id === id.toUpperCase() ? 'shuddh' : 'komal'
}

function define(id: SwaraId, name: string, label: string, devanagari: string, num: number, den: number): Swara {
  return {
    id,
    form: formOf(id),
    name,
    label,
    devanagari,
    ratio: [num, den],
    cents: CENTS_PER_OCTAVE * Math.log2(num / den),
  }
}

/** The twelve swara positions in one saptak, ascending from Sa. */
export const SWARAS: readonly Swara[] = [
  define('S', 'Sa', 'Sa', 'सा', 1, 1),
  define('r', 'komal Re', 'Re♭', 'रे', 16, 15),
  define('R', 'Re', 'Re', 'रे', 9, 8),
  define('g', 'komal Ga', 'Ga♭', 'ग', 6, 5),
  define('G', 'Ga', 'Ga', 'ग', 5, 4),
  define('m', 'Ma', 'Ma', 'म', 4, 3),
  define('M', 'tivra Ma', 'Ma♯', 'म', 45, 32),
  define('P', 'Pa', 'Pa', 'प', 3, 2),
  define('d', 'komal Dha', 'Dha♭', 'ध', 8, 5),
  define('D', 'Dha', 'Dha', 'ध', 5, 3),
  define('n', 'komal Ni', 'Ni♭', 'नि', 9, 5),
  define('N', 'Ni', 'Ni', 'नि', 15, 8),
]

export const SWARA_BY_ID: Readonly<Record<SwaraId, Swara>> = keyBy(SWARAS, (swara) => swara.id)

/** Saptak (octave register) names relative to the singer's madhya Sa. */
export type Saptak = 'ati-mandra' | 'mandra' | 'madhya' | 'taar' | 'ati-taar'

export interface SwaraReading {
  swara: Swara
  /** Octave offset from madhya Sa: -1 = mandra, 0 = madhya, +1 = taar. */
  octave: number
  saptak: Saptak
  /** Deviation from the just-intonation ideal in cents. Negative = flat, positive = sharp. */
  cents: number
  /** The detected frequency in Hz. */
  frequency: number
  /** Total distance above madhya Sa in cents (can be negative in mandra saptak). */
  centsFromSa: number
}

/** Signed distance in cents from `reference` to `frequency`. */
export function centsBetween(frequency: number, reference: number): number {
  return CENTS_PER_OCTAVE * Math.log2(frequency / reference)
}

export function saptakForOctave(octave: number): Saptak {
  if (octave <= -2) return 'ati-mandra'
  if (octave === -1) return 'mandra'
  if (octave === 0) return 'madhya'
  if (octave === 1) return 'taar'
  return 'ati-taar'
}

/**
 * Map a frequency to the nearest swara relative to the given Sa.
 *
 * The nearest match is chosen by absolute cents distance, so the deviation is
 * always within roughly ±60 cents (half the widest gap between neighbours).
 * Time: O(s) in the swara table, always twelve, so constant per reading. Space: O(1).
 */
export function frequencyToSwara(frequency: number, saHz: number): SwaraReading {
  if (!(frequency > 0) || !(saHz > 0)) {
    throw new RangeError('frequency and saHz must be positive numbers')
  }

  const centsFromSa = centsBetween(frequency, saHz)
  let octave = Math.floor(centsFromSa / CENTS_PER_OCTAVE)
  const within = centsFromSa - octave * CENTS_PER_OCTAVE // 0 <= within < 1200

  let best = SWARAS[0]
  let bestDeviation = within
  for (const swara of SWARAS) {
    const deviation = within - swara.cents
    if (Math.abs(deviation) < Math.abs(bestDeviation)) {
      best = swara
      bestDeviation = deviation
    }
  }

  // The Sa of the next saptak sits at 1200 cents; a high Ni may be closer to it.
  const deviationFromUpperSa = within - CENTS_PER_OCTAVE
  if (Math.abs(deviationFromUpperSa) < Math.abs(bestDeviation)) {
    best = SWARAS[0]
    bestDeviation = deviationFromUpperSa
    octave += 1
  }

  return {
    swara: best,
    octave,
    saptak: saptakForOctave(octave),
    cents: bestDeviation,
    frequency,
    centsFromSa,
  }
}

/** Ideal frequency of a swara in the given octave relative to Sa. */
export function swaraToFrequency(swara: Swara | SwaraId, saHz: number, octave = 0): number {
  const s = typeof swara === 'string' ? SWARA_BY_ID[swara] : swara
  const [num, den] = s.ratio
  return saHz * (num / den) * 2 ** octave
}
