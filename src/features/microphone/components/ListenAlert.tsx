import { Text } from '@/components'
import type { MicrophoneProblem } from '@/services/microphone'
import { useProblemWords } from '../hooks/useProblemWords'

interface Props {
  /** Why listening could not start; null when there is nothing to say. */
  problem: MicrophoneProblem | null
}

/**
 * Says why the app could not listen and what to do about it. It is always
 * there, empty until there is something to say, in a slot of fixed height,
 * so saying it moves nothing. Specified in docs/specs/microphone.md.
 */
export function ListenAlert({ problem }: Props) {
  const words = useProblemWords(problem)
  return (
    <Text role="alert" data-part="listen-alert" data-problem={problem?.kind} className="line-clamp-3 h-16 text-sm font-semibold text-out-of-raga">
      {words}
    </Text>
  )
}
