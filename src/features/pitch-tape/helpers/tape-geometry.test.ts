import { describe, expect, it } from 'vitest'
import { LANGUAGE, type Language } from '@/constants'
import { RAGAS, YAMAN, type Raga } from '@/domain'
import { GRID_LINE } from '../constants/tape'
import { TAPE_RANGE, markRect, tapeGrid, tapeRuns } from './tape-geometry'

const TODI = RAGAS.find((raga) => raga.id === 'todi') as Raga
const SPAN = 10_000
const NOW = 60_000

/** A reading `ago` milliseconds before now, at `cents` from Sa; null for silence. */
const point = (ago: number, cents: number | null) => ({ time: NOW - ago, centsFromSa: cents })
const runs = (points: Array<ReturnType<typeof point>>) => tapeRuns(points, NOW, SPAN)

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

  it('AC2: height is the pitch on an even scale, the bottom of the range at the bottom', () => {
    const [run] = runs([point(3, TAPE_RANGE.min), point(2, 400), point(1, TAPE_RANGE.max)])
    expect(run.map(({ y }) => y)).toEqual([1, 0.5, 0])
    const [[sa]] = runs([point(0, 0)])
    expect(sa.y).toBeCloseTo(1500 / 2200, 9)
  })

  it('AC2: a reading beyond either end is drawn at that edge', () => {
    const [run] = runs([point(1, TAPE_RANGE.max + 300), point(0, TAPE_RANGE.min - 300)])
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
  const grid = (raga: Raga, language: Language = LANGUAGE.ENGLISH) => tapeGrid(raga, language)
  const kinds = (raga: Raga) => grid(raga).map((line) => line.kind)
  const labels = (raga: Raga, language?: Language) => grid(raga, language).flatMap((line) => line.label?.text ?? [])
  const marks = (raga: Raga, language?: Language) => grid(raga, language).flatMap((line) => line.label?.mark ?? [])

  it('AC5: one line for each swara position in range, from the bottom of the tape up', () => {
    // Ma♯ to Ni of the mandra saptak, all twelve of the madhya, and Sa, komal Re and Re of the taar.
    expect(grid(YAMAN)).toHaveLength(6 + 12 + 3)
    const heights = grid(YAMAN).map((line) => line.y)
    expect(heights).toEqual(heights.toSorted((a, b) => b - a))
    expect(heights.every((y) => y >= 0 && y <= 1)).toBe(true)
  })

  it('AC6: Sa lines are their own kind, and the other swaras the raga allows are allowed lines', () => {
    expect(kinds(YAMAN).filter((kind) => kind === GRID_LINE.SA)).toHaveLength(2)
    expect(kinds(YAMAN).filter((kind) => kind === GRID_LINE.ALLOWED)).toHaveLength(4 + 6 + 1)
  })

  it('AC7: a swara the raga does not allow is a varjit line', () => {
    expect(kinds(YAMAN).filter((kind) => kind === GRID_LINE.VARJIT)).toHaveLength(2 + 5 + 1)
  })

  it('AC8: in English allowed lines carry the Latin label, with no mark; varjit lines carry none', () => {
    expect(labels(YAMAN)).toEqual(['Ma♯', 'Pa', 'Dha', 'Ni', 'Sa', 'Re', 'Ga', 'Ma♯', 'Pa', 'Dha', 'Ni', 'Sa', 'Re'])
    expect(new Set(marks(YAMAN))).toEqual(new Set(['shuddh']))
    expect(grid(YAMAN).filter((line) => line.kind === GRID_LINE.VARJIT && line.label !== null)).toEqual([])
  })

  it('AC8: in Hindi they carry the Devanagari letter, and tivra Ma asks for its stroke', () => {
    expect(labels(YAMAN, LANGUAGE.HINDI)).toEqual(['म', 'प', 'ध', 'नि', 'सा', 'रे', 'ग', 'म', 'प', 'ध', 'नि', 'सा', 'रे'])
    expect(marks(YAMAN, LANGUAGE.HINDI).filter((mark) => mark === 'tivra')).toHaveLength(2)
    expect(grid(YAMAN, LANGUAGE.HINDI).filter((line) => line.kind === GRID_LINE.VARJIT && line.label !== null)).toEqual([])
  })

  it('AC8: in Hindi the komal swaras of Todi ask for the line below', () => {
    const komal = labels(TODI, LANGUAGE.HINDI).filter((_label, position) => marks(TODI, LANGUAGE.HINDI)[position] === 'komal')
    expect(komal).toEqual(['ध', 'रे', 'ग', 'ध', 'रे'])
  })

  it('AC9: another raga gives its own grid', () => {
    expect(labels(TODI)).toEqual(['Ma♯', 'Pa', 'Dha♭', 'Ni', 'Sa', 'Re♭', 'Ga♭', 'Ma♯', 'Pa', 'Dha♭', 'Ni', 'Sa', 'Re♭'])
  })
})

describe('markRect: where a mark is drawn on a label', () => {
  // A label 20 wide whose text is centred on row 100 and starts at 4, in 50 pixel type with marks 10 long and 2 thick.
  const box = { left: 4, middle: 100, width: 20 }
  const type = { size: 50, mark: 10, thin: 2 }

  it('AC8: a shuddh swara has no mark', () => {
    expect(markRect('shuddh', box, type)).toBeNull()
  })

  it('AC8: the komal line runs the width of the letter, right against its foot', () => {
    expect(markRect('komal', box, type)).toEqual({ x: 4, y: 121, width: 20, height: 2 })
  })

  it('AC8: the tivra stroke stands over the middle of the letter, right against its headline', () => {
    expect(markRect('tivra', box, type)).toEqual({ x: 13, y: 69, width: 2, height: 10 })
  })
})
