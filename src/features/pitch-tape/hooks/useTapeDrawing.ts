import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import type { Raga } from '@/domain'
import { useLanguage } from '@/hooks/useLanguage'
import { HISTORY_SECONDS, type PitchPoint } from '@/hooks/usePitch'
import { tapeGrid, tapeRuns, type GridLine } from '../helpers/tape-geometry'
import { START_WINDOW } from '../helpers/tape-window'
import { lookFrom, paintTape } from '../services/tape-painter'

const SPAN_MS = HISTORY_SECONDS * 1000

/**
 * Paints the tape as it is at this moment. The look is read from the theme each time, so a change of raga shows.
 * Time: O(g + h) for g grid lines and h points of history. Space: O(h) for the runs of the line.
 */
function paint(canvas: HTMLCanvasElement | null, grid: readonly GridLine[], history: readonly PitchPoint[]): void {
  const context = canvas?.getContext('2d')
  if (!canvas || !context) return
  paintTape(canvas, context, lookFrom(getComputedStyle(canvas)), grid, tapeRuns(history, performance.now(), SPAN_MS, START_WINDOW), window.devicePixelRatio || 1)
}

/**
 * Draws the pitch tape on a canvas and keeps it drawn: again whenever
 * the history, the raga, the language or the canvas's size changes. Returns the ref to
 * put on the canvas.
 *
 * The painting waits for the next frame. By then the page has set the
 * raga's colours on the root element, so a change of raga is painted in
 * the new raga's colours and not the old one's.
 */
export function useTapeDrawing(history: readonly PitchPoint[], raga: Raga): RefObject<HTMLCanvasElement | null> {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [language] = useLanguage()
  // The window stands at its starting place until the tape draws on every frame and lets it follow the voice.
  const grid = useMemo(() => tapeGrid(raga, language, START_WINDOW), [raga, language])
  const [resizes, setResizes] = useState(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const observer = new ResizeObserver(() => setResizes((count) => count + 1))
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const frame = requestAnimationFrame(() => paint(canvasRef.current, grid, history))
    return () => cancelAnimationFrame(frame)
  }, [grid, history, raga, resizes])

  return canvasRef
}
