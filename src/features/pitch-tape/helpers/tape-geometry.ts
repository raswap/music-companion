import { clamp, range } from 'es-toolkit'
import { SWARAS, SWARA_BY_ID, isAllowed, type Raga } from '@/domain'
import type { PitchPoint } from '@/hooks/usePitch'
import { GRID_LINE, type GridLineKind } from '../constants/tape'

/** The pitches the tape shows, in cents from the singer's Sa. */
export const TAPE_RANGE = { min: -700, max: 1500 }
const CENTS_PER_OCTAVE = 1200

/** A grid line across the tape. `y` is a fraction of its height, 0 at the top. */
export interface GridLine {
  y: number
  kind: GridLineKind
  /** The swara's Latin label; null for a line that is not labelled. */
  label: string | null
}

/** A point of the pitch line, in fractions of the tape: x from the left, y from the top. */
export interface TapePoint {
  x: number
  y: number
}

/** How far down the tape a pitch sits. A pitch beyond the range sits on the edge it passed. */
const depth = (cents: number) => (TAPE_RANGE.max - clamp(cents, TAPE_RANGE.min, TAPE_RANGE.max)) / (TAPE_RANGE.max - TAPE_RANGE.min)

const kindOf = (raga: Raga, swara: (typeof SWARAS)[number]): GridLineKind => {
  if (!isAllowed(raga, swara.id)) return GRID_LINE.VARJIT
  return swara.id === SWARA_BY_ID.S.id ? GRID_LINE.SA : GRID_LINE.ALLOWED
}

/**
 * The grid for a raga: one line for each swara position in each saptak
 * that falls within the tape's range, from the bottom of the tape up.
 * Time: O(s · o) for s swara positions (twelve) in o saptaks (three). Space: O(s · o).
 */
export function tapeGrid(raga: Raga): GridLine[] {
  const saptaks = range(Math.floor(TAPE_RANGE.min / CENTS_PER_OCTAVE), Math.floor(TAPE_RANGE.max / CENTS_PER_OCTAVE) + 1)
  return saptaks.flatMap((saptak) =>
    SWARAS.map((swara) => ({ swara, cents: swara.cents + saptak * CENTS_PER_OCTAVE }))
      .filter(({ cents }) => cents >= TAPE_RANGE.min && cents <= TAPE_RANGE.max)
      .map(({ swara, cents }) => {
        const kind = kindOf(raga, swara)
        return { y: depth(cents), kind, label: kind === GRID_LINE.VARJIT ? null : swara.label }
      }),
  )
}

/**
 * The pitch line as runs of points, oldest first. A silence ends a run,
 * so the line is never joined across it, and a reading older than
 * `spanMs` is left out.
 * Time: O(h) in the history's points. Space: O(h).
 */
export function tapeRuns(history: readonly PitchPoint[], now: number, spanMs: number): TapePoint[][] {
  const runs: TapePoint[][] = [[]]
  history.forEach(({ time, centsFromSa }) => {
    const age = now - time
    if (centsFromSa === null) runs.push([])
    else if (age <= spanMs) runs[runs.length - 1].push({ x: 1 - age / spanMs, y: depth(centsFromSa) })
  })
  return runs.filter((run) => run.length > 0)
}
