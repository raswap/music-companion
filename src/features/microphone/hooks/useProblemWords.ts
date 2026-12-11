import { useMessages } from '@/hooks/useMessages'
import type { MicrophoneProblem } from '@/services/microphone'
import { describeProblem } from '../helpers/listen-problem'

/** Why the app could not listen, as a sentence in the language in use. Empty when it could. */
export function useProblemWords(problem: MicrophoneProblem | null): string {
  const say = useMessages('microphone')
  const said = describeProblem(problem)
  return said ? say(said.message, { reason: said.reason }) : ''
}
