import { Stack, Text, cn } from '@/components'
import { boardStrings } from '../helpers/board'
import type { FirstString } from '../types'

interface Props {
  firstString: FirstString
  playing: boolean
}

/** Each string's turn in the round, by its place: the same pluck, a beat later each. */
const PLUCK = ['animate-pluck-0', 'animate-pluck-1', 'animate-pluck-2', 'animate-pluck-3']

/**
 * The tanpura's four strings, plucked in turn while the drone plays.
 * Decoration: it is not timed to the sound, and the controls say all it
 * shows. Specified in docs/specs/tanpura.md.
 */
export function StringBoard({ firstString, playing }: Props) {
  return (
    <Stack
      data-part="board"
      data-playing={playing}
      aria-hidden="true"
      className="flex-row justify-around border-thick border-foreground bg-card px-4 py-3"
    >
      {boardStrings(firstString).map((string) => (
        <Stack key={string.place} data-part="string" className="items-center gap-1">
          <Stack
            data-part="line"
            className={cn('h-16 w-1 bg-secondary opacity-40', playing && [PLUCK[string.place], 'motion-reduce:animate-none motion-reduce:opacity-100'])}
          />
          <Text data-part="label" className="font-bold">
            {string.swara.label}
          </Text>
          <Stack data-part="dot" className={cn('size-1 rounded-full bg-foreground', !string.mandra && 'invisible')} />
        </Stack>
      ))}
    </Stack>
  )
}
