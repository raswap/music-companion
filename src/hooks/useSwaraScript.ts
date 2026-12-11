import type { SwaraReading } from '@/domain'
import { writeSwara, type WrittenSwara } from '@/helpers/swara-script'
import { useLanguage } from './useLanguage'

/** Gives a component the way to write a swara in the language in use, and again whenever the language changes. */
export function useSwaraScript(): (swara: SwaraReading['swara']) => WrittenSwara {
  const [language] = useLanguage()
  return (swara) => writeSwara(swara, language)
}
