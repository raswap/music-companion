import { useSyncExternalStore } from 'react'
import type { Language } from '@/constants'
import { currentLanguage, onLanguageChange, setLanguage } from '@/services/i18n'

/** The language the interface is in, and the function that changes it. */
export function useLanguage(): [Language, (language: Language) => void] {
  return [useSyncExternalStore(onLanguageChange, currentLanguage, currentLanguage), setLanguage]
}
