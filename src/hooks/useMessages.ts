import { useTranslation } from 'react-i18next'
import { i18n, type MessageSet } from '@/services/i18n'

/** The values for a message's places, by the name of the place. */
type MessageValues = Record<string, string | number>

/**
 * How a component says one of its messages: `say('startListening')`. The
 * text is in the current language, and the component renders again when
 * the language changes. A name the set does not have is a type error.
 */
export function useMessages<M>(set: MessageSet<M>): (name: keyof M & string, values?: MessageValues) => string {
  const { t } = useTranslation(set.namespace, { i18n })
  // Widened to a plain string: the name was already checked against the set.
  return (name: string, values = {}) => t(name, values)
}
