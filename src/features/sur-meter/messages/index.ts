import { LANGUAGE } from '@/constants'
import { addMessages } from '@/services/i18n'
import { en } from './en'
import { hi } from './hi'

/** The sur meter's text: its name, the status pill, the hints and the line beside the dial. */
export const METER_MESSAGES = addMessages('sur-meter', {
  [LANGUAGE.ENGLISH]: en,
  [LANGUAGE.HINDI]: hi,
})

/** The name of one of the sur meter's messages. */
export type MeterMessage = keyof typeof en
