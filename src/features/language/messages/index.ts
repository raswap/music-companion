import { LANGUAGE } from '@/constants'
import { addMessages } from '@/services/i18n'
import { en } from './en'
import { hi } from './hi'

/** The language switch's text. Each language's name is in its own script in both. */
export const LANGUAGE_MESSAGES = addMessages('language', {
  [LANGUAGE.ENGLISH]: en,
  [LANGUAGE.HINDI]: hi,
})
