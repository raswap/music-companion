import { Stack, Text, cn } from '@/components'
import { useMessages } from '@/hooks/useMessages'
import { describeLevel } from '../helpers/level'

interface Props {
  /** The input level as its root mean square, from 0 to 1. */
  level: number
  listening: boolean
}

/**
 * How loud the input is, so a singer can tell "nothing is arriving" from
 * "sound arrives but no clear swara was found". It keeps its place while
 * not listening, hidden. Specified in docs/specs/microphone.md.
 */
export function LevelMeter({ level, listening }: Props) {
  const say = useMessages('microphone')
  const view = describeLevel(level)
  return (
    <Stack data-part="level" data-quiet={view.quiet} className={cn('w-32 shrink-0 gap-1', !listening && 'invisible')}>
      <Text data-part="word" tone="muted" className="h-4 truncate text-xs font-semibold">
        {say(view.word)}
      </Text>
      <Stack
        role="meter"
        aria-label={say('meterLabel')}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={view.percent}
        className="h-3 w-full overflow-hidden border-thick border-foreground bg-card"
      >
        {/* Scaled, not resized, and with no transition: the level streams, and a transform lays nothing out again. */}
        <Stack data-part="fill" style={{ scale: `${view.fill} 1` }} className="h-full w-full origin-left bg-foreground" />
      </Stack>
    </Stack>
  )
}
