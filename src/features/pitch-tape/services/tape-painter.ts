import { GRID_LINE, type GridLineKind } from '../constants/tape'
import type { GridLine, TapePoint } from '../helpers/tape-geometry'

/** How the tape is drawn: everything comes from the theme's tokens. */
export interface TapeLook {
  /** The colour of each kind of grid line, and of its label. */
  colours: Record<GridLineKind, string>
  /** The colour of the pitch line. */
  line: string
  /** The label type, as a canvas font. */
  font: string
  /** The label's size in CSS pixels; its place beside the line is worked out from it. */
  fontSize: number
  /** Width of a grid line. */
  hairline: number
  /** Width of the pitch line. */
  thick: number
}

/** Lengths of the dashes and the gaps of a varjit line. */
const VARJIT_DASH = [3, 5]
const SOLID: number[] = []

/** The tape's look, read from the computed style of its canvas. */
export function lookFrom(style: CSSStyleDeclaration): TapeLook {
  const token = (name: string) => style.getPropertyValue(name).trim()
  return {
    colours: {
      [GRID_LINE.SA]: token('--color-tape-sa'),
      [GRID_LINE.ALLOWED]: token('--color-tape-allowed'),
      [GRID_LINE.VARJIT]: token('--color-tape-varjit'),
    },
    line: token('--color-tape-line'),
    font: `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`,
    fontSize: Number.parseFloat(style.fontSize),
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

  context.lineWidth = look.hairline
  context.font = look.font
  context.textBaseline = 'middle'
  const labelInset = look.fontSize / 3
  const labelRise = Math.round(look.fontSize * 0.6)
  grid.forEach(({ y, kind, label }) => {
    // On the middle of a pixel row, so a hairline is one sharp row and not two blurred ones.
    const row = Math.round(y * height) + 0.5
    context.strokeStyle = look.colours[kind]
    context.setLineDash(kind === GRID_LINE.VARJIT ? VARJIT_DASH : SOLID)
    context.beginPath()
    context.moveTo(0, row)
    context.lineTo(width, row)
    context.stroke()
    if (label === null) return
    context.fillStyle = look.colours[kind]
    context.fillText(label, labelInset, row - labelRise)
  })

  if (runs.length === 0) return
  context.strokeStyle = look.line
  context.lineWidth = look.thick
  context.lineJoin = 'round'
  context.setLineDash(SOLID)
  runs.forEach(([first, ...rest]) => {
    context.beginPath()
    context.moveTo(first.x * width, first.y * height)
    rest.forEach((point) => context.lineTo(point.x * width, point.y * height))
    context.stroke()
  })
}
