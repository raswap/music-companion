import { LANGUAGE } from '@/constants'
import { addMessages } from '@/services/i18n'
import { en } from './en'
import { hi } from './hi'

/** What the app calls the things of the music, shared by every feature: swaras and saptaks. */
export const MUSIC_MESSAGES = addMessages('music', {
  [LANGUAGE.ENGLISH]: en,
  [LANGUAGE.HINDI]: hi,
})

/** The name of one of the music messages. */
export type MusicMessage = keyof typeof en
