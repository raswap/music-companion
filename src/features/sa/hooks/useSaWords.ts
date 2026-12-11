import { useMessages } from '@/hooks/useMessages'
import { NOTE_CHOICES, type SaView } from '../helpers/sa-view'

/** The Sa control's text, in the language in use. */
export interface SaWords {
  label: string
  note: string
  /** The twelve notes in the order of the menu, each named with its harmonium key. */
  notes: Array<{ note: string; name: string }>
  octave: string
  /** The Sa in use and its frequency. */
  line: string
  fromVoice: string
  /** What to do while there is nothing to capture. Empty when there is. */
  hint: string
  fineTuning: string
  cents: string
}

/**
 * Turns the message names in a Sa view into words, and again whenever the language changes.
 * Time: O(n) in the notes, of which there are twelve. Space: O(n).
 */
export function useSaWords(view: SaView): SaWords {
  const say = useMessages('sa')
  return {
    label: say('label'),
    note: say('note'),
    notes: NOTE_CHOICES.map(({ note, message, number }) => ({ note, name: say(message, { note, number }) })),
    octave: say('octave'),
    line: say('line', { sa: view.sa, hertz: view.hertz }),
    fromVoice: say('fromVoice'),
    hint: view.hint ? say(view.hint) : '',
    fineTuning: say('fineTuning'),
    cents: say('cents'),
  }
}
