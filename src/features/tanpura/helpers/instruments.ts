import { groupBy, partition } from 'es-toolkit'
import { TANPURA_SAMPLES } from '../data/samples'
import type { ActiveSample, FirstString, InstrumentOption, TanpuraSample } from '../types'
import { nearestSample, playbackRateFor } from './playback'

export const AUTO_INSTRUMENT = 'auto'
export const SET_PREFIX = 'set:'

/**
 * Prefer recordings whose first string matches; fall back to all when none do.
 * Time: O(n) in the samples. Space: O(n).
 */
function matchingFirstString(samples: readonly TanpuraSample[], firstString: FirstString): readonly TanpuraSample[] {
  const matching = samples.filter((s) => (s.firstString ?? 'P') === firstString)
  return matching.length ? matching : samples
}

/**
 * The recording to play for a Sa, an instrument choice and a first string.
 * Time: O(n) in the samples: a constant number of passes. Space: O(n).
 */
export function pickSample(
  saHz: number,
  instrument: string,
  firstString: FirstString = 'P',
  samples: readonly TanpuraSample[] = TANPURA_SAMPLES,
): TanpuraSample | undefined {
  if (instrument.startsWith(SET_PREFIX)) {
    const id = instrument.slice(SET_PREFIX.length)
    const inSet = samples.filter((s) => s.set === id)
    if (inSet.length) return nearestSample(matchingFirstString(inSet, firstString), saHz)
  } else if (instrument !== AUTO_INSTRUMENT) {
    const fixed = samples.find((s) => s.url === instrument)
    if (fixed) return fixed
  }
  return nearestSample(matchingFirstString(samples, firstString), saHz)
}

/**
 * The choices for the recording menu: one per set, one per single recording, then "auto".
 * Time: O(n) in the samples. Space: O(n).
 */
export function instrumentOptions(samples: readonly TanpuraSample[]): InstrumentOption[] {
  const [inSets, singles] = partition(samples, (sample) => sample.set !== undefined)
  const sets = Object.entries(groupBy(inSets, (sample) => sample.set ?? ''))
  return [
    ...sets.map(([id, members]) => ({ value: SET_PREFIX + id, label: `${members[0].setLabel ?? id} (${members.length} keys)` })),
    ...singles.map((sample) => ({ value: sample.url, label: sample.label ?? sample.url, name: sample.name })),
    { value: AUTO_INSTRUMENT, label: 'Auto: nearest recording to my Sa', name: 'auto' },
  ]
}

export function describeSample(sample: TanpuraSample | undefined, saHz: number): ActiveSample | null {
  if (!sample) return null
  // Signed from the folded rate: a female Sa served by a male recording an
  // octave down reads as "down", which is what the ear hears.
  const shift = 12 * Math.log2(playbackRateFor(saHz, sample.saHz))
  return { label: sample.label ?? sample.url, name: sample.name, shiftSemitones: shift }
}
