import { LANGUAGE } from '@/constants'
import { addMessages } from '@/services/i18n'
import { en } from './en'
import { hi } from './hi'

/** The practice page's own text: its header, the listen button and the footer. */
export const PRACTICE_MESSAGES = addMessages('practice', {
  [LANGUAGE.ENGLISH]: en,
  [LANGUAGE.HINDI]: hi,
})
