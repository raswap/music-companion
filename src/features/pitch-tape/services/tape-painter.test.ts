import { describe, expect, it } from 'vitest'
import { GRID_LINE } from '../constants/tape'
import type { GridLine, TapePoint } from '../helpers/tape-geometry'
import { lookFrom, paintTape, type TapeLook } from './tape-painter'

const LOOK: TapeLook = {
  colours: { [GRID_LINE.SA]: 'sa-colour', [GRID_LINE.ALLOWED]: 'allowed-colour' },
  label: 'label-colour',
  line: 'line-colour',
  font: '500 12px Mono',
  fontSize: 12,
  mark: 4,
  markThin: 1,
  hairline: 1,
  thick: 3,
}
/** Where the grid lines start: after the label column, three times the type size. */
const COLUMN = 36
/** How wide the recording context says any text is. */
const TEXT_WIDTH = 20

/** A canvas 300 by 200 CSS pixels whose context records everything asked of it, in order. */
function recorder() {
  const calls: string[] = []
  const context = new Proxy({} as CanvasRenderingContext2D, {
    get: (_target, name) => (...args: unknown[]) => {
      calls.push(`${String(name)}(${args.join(',')})`)
      return { width: TEXT_WIDTH }
    },
    set: (_target, name, value) => Boolean(calls.push(`${String(name)}=${value}`)),
  })
  const canvas = { clientWidth: 300, clientHeight: 200, width: 0, height: 0 } as HTMLCanvasElement
  return { canvas, context, calls }
}

function painted(grid: GridLine[], runs: TapePoint[][], pixelRatio = 1) {
  const { canvas, context, calls } = recorder()
  paintTape(canvas, context, LOOK, grid, runs, pixelRatio)
  return { canvas, calls }
}

const label = (text: string, mark: GridLine['label']['mark'] = 'shuddh', saptak = 0): GridLine['label'] => ({ text, mark, saptak })
const line = (kind: GridLine['kind'], y: number, written: GridLine['label'] = label('Ga')): GridLine => ({ kind, y, label: written })
/** The calls from the one that sets `strokeStyle` to `colour` up to the stroke that follows it. */
const strokeOf = (calls: string[], colour: string) => {
  const from = calls.indexOf(`strokeStyle=${colour}`)
  return calls.slice(from, calls.indexOf('stroke()', from) + 1)
}

describe('paintTape', () => {
  it('AC20: sizes the bitmap for the pixel ratio and draws in CSS pixels', () => {
    const { canvas, calls } = painted([], [], 2)
    expect([canvas.width, canvas.height]).toEqual([600, 400])
    expect(calls.slice(0, 2)).toEqual(['setTransform(2,0,0,2,0,0)', 'clearRect(0,0,300,200)'])
  })

  it('AC15: a Sa line is solid and heavier, in the Sa colour, from the label column to the right edge', () => {
    const { calls } = painted([line(GRID_LINE.SA, 0.5, label('Sa'))], [])
    expect(strokeOf(calls, 'sa-colour')).toEqual(['strokeStyle=sa-colour', 'lineWidth=3', 'beginPath()', `moveTo(${COLUMN},100.5)`, 'lineTo(300,100.5)', 'stroke()'])
  })

  it('AC15: an allowed line is a solid hairline in its colour; nothing on the grid is dashed', () => {
    const { calls } = painted([line(GRID_LINE.ALLOWED, 0.25)], [])
    expect(strokeOf(calls, 'allowed-colour')).toEqual(['strokeStyle=allowed-colour', 'lineWidth=1', 'beginPath()', `moveTo(${COLUMN},50.5)`, 'lineTo(300,50.5)', 'stroke()'])
    expect(calls.filter((call) => call.startsWith('setLineDash(') && call !== 'setLineDash()')).toEqual([])
  })

  it('AC16, AC19: a line carries its label at the left end, level with it, in the label colour and the theme\'s type; Sa\'s in the Sa colour', () => {
    const { calls } = painted([line(GRID_LINE.ALLOWED, 0.5, label('Ga')), line(GRID_LINE.SA, 0.25, label('Sa'))], [])
    expect(calls).toContain('font=500 12px Mono')
    expect(calls.filter((call) => call.startsWith('fillText('))).toEqual(['fillText(Ga,4,100.5)', 'fillText(Sa,4,50.5)'])
    expect(calls[calls.indexOf('fillText(Ga,4,100.5)') - 1]).toBe('fillStyle=label-colour')
    expect(calls[calls.indexOf('fillText(Sa,4,50.5)') - 1]).toBe('fillStyle=sa-colour')
    expect(calls.filter((call) => call.startsWith('fillRect('))).toEqual([])
    // Painting runs on every frame, so a madhya label with no mark is not measured.
    expect(calls.filter((call) => call.startsWith('measureText('))).toEqual([])
  })

  it('AC16: a komal letter has the line drawn below it, as wide as the letter, on whole pixels so it is sharp', () => {
    const { calls } = painted([line(GRID_LINE.ALLOWED, 0.5, label('रे', 'komal'))], [])
    expect(calls).toContain('fillText(रे,4,100.5)')
    expect(calls.filter((call) => call.startsWith('fillRect('))).toEqual([`fillRect(4,106,${TEXT_WIDTH},1)`])
  })

  it('AC16: tivra Ma has the stroke drawn above the middle of it', () => {
    const { calls } = painted([line(GRID_LINE.ALLOWED, 0.5, label('म', 'tivra'))], [])
    expect(calls.filter((call) => call.startsWith('fillRect('))).toEqual(['fillRect(14,91,1,4)'])
  })

  it('AC16: a mandra label has its dot below, and an ati-taar label its two dots above, on whole pixels', () => {
    const mandra = painted([line(GRID_LINE.ALLOWED, 0.5, label('Ni', 'shuddh', -1))], []).calls
    expect(mandra.filter((call) => call.startsWith('fillRect('))).toEqual(['fillRect(13,107,2,2)'])
    const atiTaar = painted([line(GRID_LINE.SA, 0.5, label('Sa', 'shuddh', 2))], []).calls
    expect(atiTaar.filter((call) => call.startsWith('fillRect('))).toEqual(['fillRect(11,92,2,2)', 'fillRect(15,92,2,2)'])
  })

  it('AC1, AC19: a run is one stroke in the line colour, through its points scaled to the tape', () => {
    const { calls } = painted([], [[{ x: 0, y: 1 }, { x: 0.5, y: 0.5 }, { x: 1, y: 0 }]])
    expect(strokeOf(calls, 'line-colour')).toEqual(['strokeStyle=line-colour', 'lineWidth=3', 'lineJoin=round', 'beginPath()', 'moveTo(0,200)', 'lineTo(150,100)', 'lineTo(300,0)', 'stroke()'])
  })

  it('AC3: each run starts afresh, so the line is not joined across a silence', () => {
    const { calls } = painted([], [[{ x: 0, y: 0 }, { x: 0.1, y: 0 }], [{ x: 0.5, y: 1 }, { x: 0.6, y: 1 }]])
    expect(calls.filter((call) => call.startsWith('moveTo('))).toEqual(['moveTo(0,0)', 'moveTo(150,200)'])
  })

  it('AC4: with no runs it draws the grid alone', () => {
    const { calls } = painted([line(GRID_LINE.SA, 0.5)], [])
    expect(calls).not.toContain('strokeStyle=line-colour')
  })
})

describe('lookFrom', () => {
  it('AC19: reads every colour, the label type, the marks\' sizes and the line widths from the theme', () => {
    const tokens: Record<string, string> = {
      '--color-tape-sa': ' gold',
      '--color-tape-allowed': ' plum',
      '--color-muted-foreground': ' lilac',
      '--color-tape-line': ' rose',
      '--border-width-hairline': '1px',
      '--border-width-thick': '3px',
      '--spacing-mark': '0.5em',
      '--spacing-mark-thin': '0.07em',
    }
    const style = { getPropertyValue: (name: string) => tokens[name] ?? '', fontWeight: '500', fontSize: '12px', fontFamily: 'Mono' } as CSSStyleDeclaration
    expect(lookFrom(style)).toEqual({
      colours: { [GRID_LINE.SA]: 'gold', [GRID_LINE.ALLOWED]: 'plum' },
      label: 'lilac',
      line: 'rose',
      font: '500 12px Mono',
      fontSize: 12,
      // The marks are sized from the letter, as the theme sizes them in em; the thin one is never less than a pixel.
      mark: 6,
      markThin: 1,
      hairline: 1,
      thick: 3,
    })
  })
})
