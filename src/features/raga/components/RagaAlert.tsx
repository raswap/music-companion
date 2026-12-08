import { Text } from '@/components'
import type { Raga, SwaraId } from '@/domain'
import { describeAlert } from '../helpers/raga-alert'
import { useAlertWords } from '../hooks/useAlertWords'

interface Props {
  raga: Raga
  /** The varjit swara currently being held, if any. */
  varjitSwara: SwaraId | null
}

/** Says which swara is out of the raga and what to sing in its place. Shows nothing otherwise. */
export function RagaAlert({ raga, varjitSwara }: Props) {
  const words = useAlertWords(describeAlert(raga, varjitSwara))
  return (
    words && (
      <Text role="alert" className="flex min-h-control w-full items-center bg-out-of-raga px-4 py-2 font-semibold text-out-of-raga-foreground shadow-md">
        {words}
      </Text>
    )
  )
}
