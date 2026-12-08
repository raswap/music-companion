import { useTranslation } from 'react-i18next'
import { i18n, type MessageGroup, type MessageName } from '@/services/i18n'

/** The values for a message's places, by the name of the place. */
type MessageValues = Record<string, string | number>

/**
 * How a component says its messages: `const say = useMessages('practice')`
 * and then `say('startListening')`. The text is in the current language,
 * and the component renders again when the language changes. A group or a
 * name that is not in the locale files is a type error.
 */
export function useMessages<Group extends MessageGroup>(group: Group): (name: MessageName<Group>, values?: MessageValues) => string {
  const { t } = useTranslation(group, { i18n })
  // Widened to a plain string: the name was already checked against the group.
  return (name: string, values = {}) => t(name, values)
}
