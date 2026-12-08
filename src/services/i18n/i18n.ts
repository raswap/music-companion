import { createInstance } from 'i18next'
import { LANGUAGE, type Language } from '@/constants'
import { readSetting, writeSetting } from '@/helpers/saved-setting'
import { LANGUAGE_TAG, chooseLanguage } from './language'

const STORAGE_KEY = 'music-companion.language'
const ENGLISH_TAG = LANGUAGE_TAG[LANGUAGE.ENGLISH]

/** The messages of one page, feature or global module, in every language. */
export interface MessageSet<M> {
  readonly namespace: string
  readonly messages: Record<Language, M>
}

/**
 * The one i18next instance. It starts in English with no messages; each
 * module adds its own with `addMessages` as it is imported, so both
 * languages are part of the bundle and nothing is fetched.
 */
export const i18n = createInstance()
void i18n.init({
  lng: ENGLISH_TAG,
  fallbackLng: ENGLISH_TAG,
  resources: {},
  initAsync: false,
  // React escapes what it renders, so i18next must not escape it again.
  interpolation: { escapeValue: false },
  // A message in neither language shows nothing, never its internal name.
  parseMissingKeyHandler: () => '',
  react: { useSuspense: false },
})

/**
 * Registers a module's messages under its own namespace and returns the
 * set a component passes to `useMessages`.
 * Time: O(l · m) for l languages and m messages. Space: O(l · m).
 */
export function addMessages<M extends Record<string, string>>(
  namespace: string,
  messages: Record<Language, M>,
): MessageSet<M> {
  Object.values(LANGUAGE).forEach((language) =>
    i18n.addResourceBundle(LANGUAGE_TAG[language], namespace, messages[language]),
  )
  return { namespace, messages }
}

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
