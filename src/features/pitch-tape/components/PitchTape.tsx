import { cn } from '@/components'
import { LANGUAGE, type Language } from '@/constants'
import type { Raga } from '@/domain'
import { useLanguage } from '@/hooks/useLanguage'
import { useMessages } from '@/hooks/useMessages'
import type { PitchPoint } from '@/hooks/usePitch'
import { useTapeDrawing } from '../hooks/useTapeDrawing'

interface Props {
  history: readonly PitchPoint[]
  raga: Raga
}

/** The face the grid's labels are set in: the figures face has no Devanagari, so Hindi uses the text face. */
const LABEL_FACE: Record<Language, string> = {
  [LANGUAGE.ENGLISH]: 'font-mono',
  [LANGUAGE.HINDI]: 'font-sans',
}

/**
 * The last ten seconds of the singer's pitch as a line across the raga's
 * swaras. Its type classes are read by the drawing for the grid's labels.
 * Specified in docs/specs/pitch-tape.md.
 */
export function PitchTape({ history, raga }: Props) {
  const say = useMessages('pitchTape')
  const [language] = useLanguage()
  const canvasRef = useTapeDrawing(history, raga)
  return <canvas ref={canvasRef} role="img" aria-label={say('label')} className={cn('block h-56 w-full bg-card text-xs font-medium', LABEL_FACE[language])} />
}
