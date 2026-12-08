import type { TanpuraSample } from '../types'

/**
 * Playback rate that brings a sample recorded at `sampleSaHz` to `targetSaHz`,
 * folded into the range [1/sqrt(2), sqrt(2)] (within six semitones) by octave
 * steps. A tanpura an octave below the singer's Sa is still a Sa-Pa drone in
 * the right key, whereas a seven-semitone pitch shift sounds like a toy.
 * Time: O(log r), r being the ratio between the two Sa: one step per octave apart. Space: O(1).
 */
export function playbackRateFor(targetSaHz: number, sampleSaHz: number): number {
  let rate = targetSaHz / sampleSaHz
  const upper = Math.SQRT2
  while (rate > upper) rate /= 2
  while (rate < 1 / upper) rate *= 2
  return rate
}

/** Absolute pitch-shift distance in semitones after octave folding. */
export function shiftSemitones(targetSaHz: number, sampleSaHz: number): number {
  return Math.abs(12 * Math.log2(playbackRateFor(targetSaHz, sampleSaHz)))
}

/**
 * Pick the sample needing the smallest pitch shift, or undefined when none.
 * Time: O(n) in the samples. Space: O(1).
 */
export function nearestSample<T extends TanpuraSample>(samples: readonly T[], saHz: number): T | undefined {
  let best: T | undefined
  let bestShift = Infinity
  for (const s of samples) {
    const shift = shiftSemitones(saHz, s.saHz)
    if (shift < bestShift) {
      best = s
      bestShift = shift
    }
  }
  return best
}
