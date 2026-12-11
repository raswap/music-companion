import { useMessages } from '@/hooks/useMessages'
import { useSwaraScript } from '@/hooks/useSwaraScript'
import { instrumentOptions } from '../helpers/instruments'
import { brightnessText } from '../helpers/shift'
import { FIRST_STRING_CHOICES, type TanpuraView } from '../helpers/tanpura-view'
import type { FirstString, TanpuraSample } from '../types'

/** The tanpura's text, in the language in use. */
export interface TanpuraWords {
  label: string
  button: string
  /** What plays, or that the synthesized drone plays in the recording's place. Empty when neither. */
  status: string
  /** Why the drone could not start. Empty when it could. */
  alert: string
  firstString: string
  /** The first string's three choices, each named in the script of the language. */
  firstStrings: Array<{ id: FirstString; name: string }>
  volume: string
  sound: string
  recording: string
  /** The recordings to choose from, in the order of the list. */
  recordings: Array<{ value: string; name: string }>
  brightness: string
  /** The brightness as shown and spoken: "+3 dB". */
  brightnessValue: string
}

/**
 * Turns the message names in a tanpura view into words, and again whenever the language changes.
 * Time: O(n) in the samples, for the list of recordings. Space: O(n).
 */
export function useTanpuraWords(view: TanpuraView, brightness: number, samples: readonly TanpuraSample[]): TanpuraWords {
  const say = useMessages('tanpura')
  const write = useSwaraScript()
  const { recording, failure } = view
  const playing =
    recording &&
    say('playing', {
      recording: recording.name ? say(recording.name) : recording.label,
      shift: say(recording.shift.message, { semitones: recording.shift.semitones }),
    })
  return {
    label: say('label'),
    button: say(view.button),
    status: playing ?? (view.synthesized ? say('synthesized') : ''),
    alert: failure ? say(failure.message, { reason: failure.reason }) : '',
    firstString: say('firstString'),
    firstStrings: FIRST_STRING_CHOICES.map(({ id, swara }) => ({ id, name: write(swara).text })),
    volume: say('volume'),
    sound: say('sound'),
    recording: say('recording'),
    recordings: instrumentOptions(samples).map((option) => ({ value: option.value, name: option.name ? say(option.name) : option.label })),
    brightness: say('brightness'),
    brightnessValue: say('decibels', { value: brightnessText(brightness) }),
  }
}
