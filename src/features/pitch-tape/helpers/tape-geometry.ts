import { clamp, range } from 'es-toolkit'
import type { Language } from '@/constants'
import { SWARAS, SWARA_BY_ID, isAllowed, type Raga, type SwaraForm } from '@/domain'
import { writeSwara, type WrittenSwara } from '@/helpers/swara-script'
import type { PitchPoint } from '@/hooks/usePitch'
import { GRID_LINE, type GridLineKind } from '../constants/tape'
import { WINDOW_SPAN, windowEdges, type TapeWindow } from './tape-window'

const CENTS_PER_OCTAVE = 1200

/** A swara's label as the tape writes it: in the script of the language, with its saptak (0 madhya, -1 mandra, 1 taar, ±2 ati). */
export type TapeLabel = WrittenSwara & { saptak: number }

/** A grid line across the tape. `y` is a fraction of its height, 0 at the top. */
export interface GridLine {
  y: number
  kind: GridLineKind
  label: TapeLabel
}

/** A label as it sits on the tape, in CSS pixels: its left edge, the row its text is centred on, and its measured width. */
export interface LabelBox {
  left: number
  middle: number
  width: number
}

/** The type a label is set in: its size, and the length and thickness of the marks drawn on it. */
export interface LabelType {
  size: number
  mark: number
  thin: number
}

/** A filled rectangle on the tape, in CSS pixels. */
export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

/** A point of the pitch line, in fractions of the tape: x from the left, y from the top. */
export interface TapePoint {
  x: number
  y: number
}

/** How far down the tape a pitch sits in the window. A pitch beyond the window sits on the edge it passed. */
const depth = (window: TapeWindow, cents: number) => {
  const { bottom, top } = windowEdges(window)
  return (top - clamp(cents, bottom, top)) / WINDOW_SPAN
}

/**
 * The grid for a raga in a window: one line for each swara the raga allows, in each saptak the
 * window shows, from the bottom of the tape up. A swara the raga does not allow has no line.
 * Time: O(s · o) for s swara positions (twelve) in o saptaks (at most three). Space: O(s · o).
 */
export function tapeGrid(raga: Raga, language: Language, window: TapeWindow): GridLine[] {
  const { bottom, top } = windowEdges(window)
  const saptaks = range(Math.floor(bottom / CENTS_PER_OCTAVE), Math.floor(top / CENTS_PER_OCTAVE) + 1)
  return saptaks.flatMap((saptak) =>
    SWARAS.filter((swara) => isAllowed(raga, swara.id))
      .map((swara) => ({ swara, cents: swara.cents + saptak * CENTS_PER_OCTAVE }))
      .filter(({ cents }) => cents >= bottom && cents <= top)
      .map(({ swara, cents }) => ({
        y: depth(window, cents),
        kind: swara.id === SWARA_BY_ID.S.id ? GRID_LINE.SA : GRID_LINE.ALLOWED,
        label: { ...writeSwara(swara, language), saptak },
      })),
  )
}

/**
 * How far a Devanagari letter reaches from the middle of its line, up to its headline and down to its foot, as a
 * share of the type size. The marks sit right against the letter: on the tape the next label is close by.
 */
const LETTER_REACH = 0.42

const MARK_RECT: Record<SwaraForm, (box: LabelBox, type: LabelType) => Rect | null> = {
  shuddh: () => null,
  // A line the width of the letter, just below it.
  komal: ({ left, middle, width }, { size, thin }) => ({ x: left, y: middle + size * LETTER_REACH, width, height: thin }),
  // A stroke over the middle of the letter, just above it.
  tivra: ({ left, middle, width }, { size, mark, thin }) => ({
    x: left + width / 2 - thin / 2,
    y: middle - size * LETTER_REACH - mark,
    width: thin,
    height: mark,
  }),
}

/** Where the Bhatkhande mark of a form is drawn on a label: the line below komal, the stroke above tivra; null for none. */
export const markRect = (mark: SwaraForm, box: LabelBox, type: LabelType): Rect | null => MARK_RECT[mark](box, type)

/**
 * Where a label's saptak dots go, as Bhatkhande writes them: below the letter for mandra, above for taar, one for each
 * saptak away from madhya. They clear the komal line or the tivra stroke, which sit closer to the letter.
 * Time: O(d) in the dots, at most two. Space: O(d).
 */
export function dotRects(saptak: number, mark: SwaraForm, { left, middle, width }: LabelBox, { size, mark: stroke, thin }: LabelType): Rect[] {
  const dot = 2 * thin
  const reach = size * LETTER_REACH
  const y = saptak < 0 ? middle + reach + (mark === 'komal' ? 2 * thin : thin) : middle - reach - (mark === 'tivra' ? stroke + thin : thin) - dot
  const count = Math.abs(saptak)
  const first = left + width / 2 - (count * dot + (count - 1) * dot) / 2
  return range(count).map((index) => ({ x: first + index * 2 * dot, y, width: dot, height: dot }))
}

/**
 * The pitch line as runs of points in the window, oldest first. A silence
 * ends a run, so the line is never joined across it, and a reading older
 * than `spanMs` is left out.
 * Time: O(h) in the history's points. Space: O(h).
 */
export function tapeRuns(history: readonly PitchPoint[], now: number, spanMs: number, window: TapeWindow): TapePoint[][] {
  const runs: TapePoint[][] = [[]]
  history.forEach(({ time, centsFromSa }) => {
    const age = now - time
    if (centsFromSa === null) runs.push([])
    else if (age <= spanMs) runs[runs.length - 1].push({ x: 1 - age / spanMs, y: depth(window, centsFromSa) })
  })
  return runs.filter((run) => run.length > 0)
}
