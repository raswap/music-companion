import type { Raga } from '@/domain'
import { useMessages } from '@/hooks/useMessages'
import type { PitchPoint } from '@/hooks/usePitch'
import { useTapeDrawing } from '../hooks/useTapeDrawing'

interface Props {
  history: readonly PitchPoint[]
  raga: Raga
}

/**
 * The last ten seconds of the singer's pitch as a line across the raga's
 * swaras. Its type classes are read by the drawing for the grid's labels.
 * Specified in docs/specs/pitch-tape.md.
 */
export function PitchTape({ history, raga }: Props) {
  const say = useMessages('pitchTape')
  const canvasRef = useTapeDrawing(history, raga)
  return <canvas ref={canvasRef} role="img" aria-label={say('label')} className="block h-56 w-full bg-card font-mono text-xs font-medium" />
}
