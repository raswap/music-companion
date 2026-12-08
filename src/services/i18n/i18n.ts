import { createInstance } from 'i18next'
import en from '@/assets/locales/en.json'
import hi from '@/assets/locales/hi.json'
import { LANGUAGE, type Language } from '@/constants'
import { readSetting, writeSetting } from '@/helpers/saved-setting'
import { LANGUAGE_TAG, chooseLanguage } from './language'

const STORAGE_KEY = 'music-companion.language'
const ENGLISH_TAG = LANGUAGE_TAG[LANGUAGE.ENGLISH]

/** Every message of the app, by group. The English file is the reference for the names. */
export type Messages = typeof en
/** A group of messages: a page, a feature or a subject several features share. */
export type MessageGroup = keyof Messages
/** The name of a message in a group. */
export type MessageName<Group extends MessageGroup> = keyof Messages[Group] & string

/** Typed against the English file, so a group or a message missing from Hindi does not compile. */
const HINDI: Messages = hi

/**
 * The one i18next instance, holding both languages from the start: the
 * locale files are part of the bundle and nothing is fetched. Each group
 * in them is an i18next namespace.
 */
export const i18n = createInstance()
void i18n.init({
  lng: ENGLISH_TAG,
  fallbackLng: ENGLISH_TAG,
  resources: { [ENGLISH_TAG]: en, [LANGUAGE_TAG[LANGUAGE.HINDI]]: HINDI },
  initAsync: false,
  // React escapes what it renders, so i18next must not escape it again.
  interpolation: { escapeValue: false },
  // A message in neither language shows nothing, never its internal name.
  parseMissingKeyHandler: () => '',
  react: { useSuspense: false },
})

let current: Language = LANGUAGE.ENGLISH

/** The language the interface is in now. */
export const currentLanguage = (): Language => current

/** Calls `listener` after every change of language. Returns the function that stops it. */
export function onLanguageChange(listener: () => void): () => void {
  i18n.on('languageChanged', listener)
  return () => i18n.off('languageChanged', listener)
}

/** Shows the interface in a language and marks the page with it. */
function show(language: Language): Language {
  const tag = LANGUAGE_TAG[language]
  current = language
  void i18n.changeLanguage(tag)
  document.documentElement.lang = tag
  return language
}

/** Called once before the first render: the saved choice, else the browser's. */
export function startLanguage(): Language {
  return show(chooseLanguage(readSetting(STORAGE_KEY), navigator.languages))
}

/** The singer chose a language: show it and remember it for the next visit. */
export function setLanguage(language: Language): void {
  writeSetting(STORAGE_KEY, language)
  show(language)
}
