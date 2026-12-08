import { Segment, SegmentedControl } from '@/components'
import { LANGUAGE, type Language } from '@/constants'
import { useLanguage } from '@/hooks/useLanguage'
import { useMessages } from '@/hooks/useMessages'
import { LANGUAGE_TAG } from '@/services/i18n'
import type { en } from '../messages/en'
import { LANGUAGE_MESSAGES } from '../messages'

/** The message that names each language, in that language's own script. */
const NAME: Record<Language, keyof typeof en> = {
  [LANGUAGE.ENGLISH]: 'english',
  [LANGUAGE.HINDI]: 'hindi',
}

/** The choice between English and Hindi. Changing it changes the whole interface at once. */
export function LanguageSwitch() {
  const say = useMessages(LANGUAGE_MESSAGES)
  const [language, setLanguage] = useLanguage()
  return (
    <SegmentedControl aria-label={say('label')} value={language} onValueChange={setLanguage}>
      {Object.values(LANGUAGE).map((option) => (
        <Segment key={option} value={option} lang={LANGUAGE_TAG[option]}>
          {say(NAME[option])}
        </Segment>
      ))}
    </SegmentedControl>
  )
}
