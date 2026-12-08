import { MUSIC_MESSAGES, SAPTAK_NAME, SWARA_NAME } from '@/domain'
import { useMessages } from '@/hooks/useMessages'
import type { MeterView } from '../helpers/meter'
import { METER_MESSAGES } from '../messages'

/** The sur meter's text, in the language in use. */
export interface MeterWords {
  /** The meter's name, for assistive technology. */
  label: string
  pill: string
  /** What a screen reader hears: the swara and the state, never the cents value. */
  status: string
  hint: string | null
  /** The line beside the dial: the frequency and the saptak. */
  reading: string | null
}

/** Turns the message names in a meter view into words, and again whenever the language changes. */
export function useMeterWords({ reading, pill, hint, hertz }: MeterView): MeterWords {
  const say = useMessages(METER_MESSAGES)
  const music = useMessages(MUSIC_MESSAGES)
  const state = say(pill)
  if (!reading) return { label: say('label'), pill: state, status: state, hint: null, reading: null }

  const swara = music(SWARA_NAME[reading.swara.id])
  return {
    label: say('label'),
    pill: state,
    status: say('status', { swara, state }),
    hint: hint && say(hint, { swara }),
    reading: hertz && say('reading', { hertz, saptak: music(SAPTAK_NAME[reading.saptak]) }),
  }
}
