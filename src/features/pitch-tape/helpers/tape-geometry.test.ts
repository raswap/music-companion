import { describe, expect, it } from 'vitest'
import { LANGUAGE, type Language } from '@/constants'
import { RAGAS, YAMAN, type Raga } from '@/domain'
import { GRID_LINE } from '../constants/tape'
import { dotRects, markRect, tapeGrid, tapeRuns } from './tape-geometry'
import { START_WINDOW, WINDOW_SPAN, type TapeWindow } from './tape-window'

const TODI = RAGAS.find((raga) => raga.id === 'todi') as Raga
const SPAN = 10_000
const NOW = 60_000
/** A window whose middle is at `centre` cents, standing still. */
const windowAt = (centre: number): TapeWindow => ({ centre, velocity: 0, target: centre, held: 0 })

/** A reading `ago` milliseconds before now, at `cents` from Sa; null for silence. */
const point = (ago: number, cents: number | null) => ({ time: NOW - ago, centsFromSa: cents })
const runs = (points: Array<ReturnType<typeof point>>, window = START_WINDOW) => tapeRuns(points, NOW, SPAN, window)

describe('tapeRuns: the line', () => {
  it('AC1: the newest reading is at the right edge and older ones are further left, in proportion', () => {
    const [run] = runs([point(10_000, 0), point(5_000, 0), point(2_500, 0), point(0, 0)])
    expect(run.map(({ x }) => x)).toEqual([0, 0.5, 0.75, 1])
  })

  it('AC1: a reading older than the span is not drawn', () => {
    const [run] = runs([point(10_001, 0), point(9_000, 0), point(0, 0)])
    expect(run).toHaveLength(2)
    expect(run[0].x).toBeCloseTo(0.1, 9)
    expect(run[1].x).toBe(1)
  })

  it('AC2, AC8: height is the pitch on an even scale across the window, its bottom edge at the bottom', () => {
    const [run] = runs([point(3, -300), point(2, 550), point(1, 1400)])
    expect(run.map(({ y }) => y)).toEqual([1, 0.5, 0])
    const [[sa]] = runs([point(0, 0)])
    expect(sa.y).toBeCloseTo(1400 / WINDOW_SPAN, 9)
  })

  it('AC10: the line is drawn in the window where it is: a window moved down shows lower readings', () => {
    const [[mandraSa]] = runs([point(0, -1200)], windowAt(-775))
    expect(mandraSa.y).toBeCloseTo(0.75, 9)
  })

  it('AC12: a reading beyond the window is drawn at the tape\'s edge', () => {
    const [run] = runs([point(1, 1400 + 300), point(0, -300 - 300)])
    expect(run.map(({ y }) => y)).toEqual([0, 1])
  })

  it('AC3: a silence makes a gap: the line is two runs, never joined across it', () => {
    const drawn = runs([point(5, 0), point(4, 10), point(3, null), point(2, null), point(1, 200), point(0, 210)])
    expect(drawn.map((run) => run.length)).toEqual([2, 2])
  })

  it('AC4: with no readings, or only silence, there is no line', () => {
    expect(runs([])).toEqual([])
    expect(runs([point(2, null), point(1, null)])).toEqual([])
  })
})

describe('tapeGrid: the grid', () => {
  const grid = (raga: Raga, language: Language = LANGUAGE.ENGLISH, window = START_WINDOW) => tapeGrid(raga, language, window)
  const kinds = (raga: Raga) => grid(raga).map((line) => line.kind)
  const labels = (raga: Raga, language?: Language, window?: TapeWindow) => grid(raga, language, window).map((line) => line.label.text)
  const marks = (raga: Raga, language?: Language) => grid(raga, language).map((line) => line.label.mark)
  const saptaks = (raga: Raga, window?: TapeWindow) => grid(raga, LANGUAGE.ENGLISH, window).map((line) => line.label.saptak)

  it('AC15: one line for each swara the raga allows, in every saptak the window shows, from the bottom of the tape up', () => {
    // Mandra Ni, the seven of the madhya saptak, and taar Sa. The swaras are tuned in just intonation, so mandra Dha
    // (316 cents below Sa) and taar Re (1404 above) fall just outside a window from 300 below to 1400 above.
    expect(grid(YAMAN)).toHaveLength(1 + 7 + 1)
    const heights = grid(YAMAN).map((line) => line.y)
    expect(heights).toEqual(heights.toSorted((a, b) => b - a))
    expect(heights.every((y) => y >= 0 && y <= 1)).toBe(true)
  })

  it('AC15: Sa lines are their own kind and the other swaras are allowed lines; a swara the raga does not allow has none', () => {
    expect(kinds(YAMAN).filter((kind) => kind === GRID_LINE.SA)).toHaveLength(2)
    expect(kinds(YAMAN).filter((kind) => kind === GRID_LINE.ALLOWED)).toHaveLength(7)
    // Shuddh Ma is varjit in Yaman: no line stands where it would be, between Ga and Ma♯.
    expect(labels(YAMAN)).not.toContain('Ma')
  })

  it('AC16: in English every line carries the Latin label, with its saptak', () => {
    expect(labels(YAMAN)).toEqual(['Ni', 'Sa', 'Re', 'Ga', 'Ma♯', 'Pa', 'Dha', 'Ni', 'Sa'])
    expect(saptaks(YAMAN)).toEqual([-1, 0, 0, 0, 0, 0, 0, 0, 1])
    expect(new Set(marks(YAMAN))).toEqual(new Set(['shuddh']))
  })

  it('AC16: a window low down shows ati-mandra swaras, saptak -2', () => {
    const low = windowAt(-2400 + WINDOW_SPAN / 2)
    expect(labels(YAMAN, LANGUAGE.ENGLISH, low)[0]).toBe('Sa')
    expect(saptaks(YAMAN, low)[0]).toBe(-2)
    expect(new Set(saptaks(YAMAN, low))).toEqual(new Set([-2, -1]))
  })

  it('AC16: in Hindi they carry the Devanagari letter, and tivra Ma asks for its stroke', () => {
    expect(labels(YAMAN, LANGUAGE.HINDI)).toEqual(['नि', 'सा', 'रे', 'ग', 'म', 'प', 'ध', 'नि', 'सा'])
    expect(marks(YAMAN, LANGUAGE.HINDI).filter((mark) => mark === 'tivra')).toHaveLength(1)
  })

  it('AC16: in Hindi the komal swaras of Todi ask for the line below', () => {
    const komal = labels(TODI, LANGUAGE.HINDI).filter((_label, position) => marks(TODI, LANGUAGE.HINDI)[position] === 'komal')
    expect(komal).toEqual(['रे', 'ग', 'ध', 'रे'])
  })

  it('AC18: another raga gives its own grid', () => {
    // Todi's komal Re of the taar saptak, at 1312 cents, is inside the window; its komal Dha of the mandra, at 386 below, is not.
    expect(labels(TODI)).toEqual(['Ni', 'Sa', 'Re♭', 'Ga♭', 'Ma♯', 'Pa', 'Dha♭', 'Ni', 'Sa', 'Re♭'])
  })
})

describe('markRect: where a mark is drawn on a label', () => {
  // A label 20 wide whose text is centred on row 100 and starts at 4, in 50 pixel type with marks 10 long and 2 thick.
  const box = { left: 4, middle: 100, width: 20 }
  const type = { size: 50, mark: 10, thin: 2 }

  it('AC16: a shuddh swara has no mark', () => {
    expect(markRect('shuddh', box, type)).toBeNull()
  })

  it('AC16: the komal line runs the width of the letter, right against its foot', () => {
    expect(markRect('komal', box, type)).toEqual({ x: 4, y: 121, width: 20, height: 2 })
  })

  it('AC16: the tivra stroke stands over the middle of the letter, right against its headline', () => {
    expect(markRect('tivra', box, type)).toEqual({ x: 13, y: 69, width: 2, height: 10 })
  })
})

describe('dotRects: the saptak dots on a label', () => {
  // As above: a label 20 wide centred on row 100 from 4, in 50 pixel type with marks 10 long and 2 thick. A dot is twice as thick: 4.
  const box = { left: 4, middle: 100, width: 20 }
  const type = { size: 50, mark: 10, thin: 2 }

  it('AC16: a madhya swara has no dot', () => {
    expect(dotRects(0, 'shuddh', box, type)).toEqual([])
  })

  it('AC16: mandra has one dot below the middle of the letter, and ati-mandra two side by side', () => {
    expect(dotRects(-1, 'shuddh', box, type)).toEqual([{ x: 12, y: 123, width: 4, height: 4 }])
    expect(dotRects(-2, 'shuddh', box, type)).toEqual([
      { x: 8, y: 123, width: 4, height: 4 },
      { x: 16, y: 123, width: 4, height: 4 },
    ])
  })

  it('AC16: taar has one dot above the letter, and ati-taar two', () => {
    expect(dotRects(1, 'shuddh', box, type)).toEqual([{ x: 12, y: 73, width: 4, height: 4 }])
    expect(dotRects(2, 'shuddh', box, type).map((dot) => dot.y)).toEqual([73, 73])
  })

  it('AC16: below a komal line the dot goes under the line, and above a tivra stroke over the stroke', () => {
    expect(dotRects(-1, 'komal', box, type)).toEqual([{ x: 12, y: 125, width: 4, height: 4 }])
    expect(dotRects(1, 'tivra', box, type)).toEqual([{ x: 12, y: 63, width: 4, height: 4 }])
  })
})
