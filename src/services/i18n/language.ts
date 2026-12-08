import { LANGUAGE, type Language } from '@/constants'

/** The tag browsers and i18next know each language by. */
export const LANGUAGE_TAG: Record<Language, string> = {
  [LANGUAGE.ENGLISH]: 'en',
  [LANGUAGE.HINDI]: 'hi',
}

const isLanguage = (value: string | null): value is Language => value !== null && Object.hasOwn(LANGUAGE, value)

/** The language part of a browser's tag, in lower case: "hi-IN" gives "hi". */
const languagePart = (tag: string | undefined) => tag?.toLowerCase().split('-')[0]

/**
 * The language to show: the saved choice when it is one of ours, otherwise
 * Hindi when the browser's first preferred language is Hindi, otherwise
 * English.
 */
export function chooseLanguage(saved: string | null, preferred: readonly string[]): Language {
  if (isLanguage(saved)) return saved
  return languagePart(preferred[0]) === LANGUAGE_TAG[LANGUAGE.HINDI] ? LANGUAGE.HINDI : LANGUAGE.ENGLISH
}
