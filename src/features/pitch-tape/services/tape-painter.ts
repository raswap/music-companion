import { GRID_LINE, type GridLineKind } from '../constants/tape'
import { dotRects, markRect, type GridLine, type Rect, type TapePoint } from '../helpers/tape-geometry'

/** How the tape is drawn: everything comes from the theme's tokens. */
export interface TapeLook {
  /** The colour of each kind of grid line. Sa's label is in Sa's colour too. */
  colours: Record<GridLineKind, string>
  /** The colour of the other labels: readable against the tape, which a grid line's colour is not. */
  label: string
  /** The colour of the pitch line. */
  line: string
  /** The label type, as a canvas font. */
  font: string
  /** The label's size in CSS pixels; its place beside the line is worked out from it. */
  fontSize: number
  /** The length of the stroke above tivra Ma, sized from the letter as the theme sizes it. */
  mark: number
  /** The thickness of that stroke and of the line below a komal swara: never less than a pixel. */
  markThin: number
  /** Width of a grid line. */
  hairline: number
  /** Width of the pitch line. */
  thick: number
}

/** The width of the label column at the left, in type sizes. The grid lines start after it, so none runs under a label. */
const LABEL_COLUMN = 3

/** The tape's look, read from the computed style of its canvas. */
export function lookFrom(style: CSSStyleDeclaration): TapeLook {
  const token = (name: string) => style.getPropertyValue(name).trim()
  return {
    colours: {
      [GRID_LINE.SA]: token('--color-tape-sa'),
      [GRID_LINE.ALLOWED]: token('--color-tape-allowed'),
    },
    label: token('--color-muted-foreground'),
    line: token('--color-tape-line'),
    font: `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`,
    fontSize: Number.parseFloat(style.fontSize),
    // The theme gives the marks in em, so they scale with the letter here as they do on the ladder.
    mark: Number.parseFloat(token('--spacing-mark')) * Number.parseFloat(style.fontSize),
    markThin: Math.max(1, Number.parseFloat(token('--spacing-mark-thin')) * Number.parseFloat(style.fontSize)),
    hairline: Number.parseFloat(token('--border-width-hairline')),
    thick: Number.parseFloat(token('--border-width-thick')),
  }
}

/**
 * Paints the grid and the pitch line onto the canvas, replacing what was
 * there. The bitmap is sized for the screen's pixel ratio, so the drawing
 * is sharp, and everything is placed in CSS pixels.
 * Time: O(g + p) for g grid lines and p points of the pitch line. Space: O(1).
 */
export function paintTape(
  canvas: HTMLCanvasElement,
  context: CanvasRenderingContext2D,
  look: TapeLook,
  grid: readonly GridLine[],
  runs: readonly TapePoint[][],
  pixelRatio: number,
): void {
  const { clientWidth: width, clientHeight: height } = canvas
  if (canvas.width !== width * pixelRatio || canvas.height !== height * pixelRatio) {
    canvas.width = width * pixelRatio
    canvas.height = height * pixelRatio
  }
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
  context.clearRect(0, 0, width, height)

  context.font = look.font
  context.textBaseline = 'middle'
  const labelInset = look.fontSize / 3
  const column = LABEL_COLUMN * look.fontSize
  const type = { size: look.fontSize, mark: look.mark, thin: look.markThin }
  grid.forEach(({ y, kind, label }) => {
    // Sa's line is heavier. A line an odd number of pixels wide sits on the middle of a pixel row, so it is sharp, not blurred.
    const lineWidth = kind === GRID_LINE.SA ? look.thick : look.hairline
    const row = Math.round(y * height) + (Math.round(lineWidth) % 2) / 2
    context.strokeStyle = look.colours[kind]
    context.lineWidth = lineWidth
    context.beginPath()
    context.moveTo(column, row)
    context.lineTo(width, row)
    context.stroke()
    // Level with its own line: the text's middle is the line's row.
    context.fillStyle = kind === GRID_LINE.SA ? look.colours[kind] : look.label
    context.fillText(label.text, labelInset, row)
    // Most labels have no mark and no dot, and this runs on every frame: measure only the ones that do.
    if (label.mark === 'shuddh' && label.saptak === 0) return
    const box = { left: labelInset, middle: row, width: context.measureText(label.text).width }
    // The komal line, the tivra stroke and the saptak dots are drawn, not typed: the fonts have no glyphs for them.
    ;[markRect(label.mark, box, type), ...dotRects(label.saptak, label.mark, box, type)].forEach((rect) => rect && fill(context, rect))
  })

  if (runs.length === 0) return
  context.strokeStyle = look.line
  context.lineWidth = look.thick
  context.lineJoin = 'round'
  runs.forEach(([first, ...rest]) => {
    context.beginPath()
    context.moveTo(first.x * width, first.y * height)
    rest.forEach((point) => context.lineTo(point.x * width, point.y * height))
    context.stroke()
  })
}

/** On whole pixels, so a mark one pixel thick is one sharp row or column and not two blurred ones. */
function fill(context: CanvasRenderingContext2D, { x, y, width, height }: Rect): void {
  context.fillRect(Math.round(x), Math.round(y), Math.round(width), Math.round(height))
}
