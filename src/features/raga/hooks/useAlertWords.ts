import { useMessages } from '@/hooks/useMessages'
import type { RagaAlertView } from '../helpers/raga-alert'

/** The alert's sentence in the language in use; null when there is no alert. */
export function useAlertWords(alert: RagaAlertView | null): string | null {
  const say = useMessages('raga')
  const music = useMessages('music')
  if (!alert) return null
  return say(alert.message, {
    swara: music(alert.swara),
    raga: music(alert.raga),
    instead: alert.instead ? music(alert.instead) : '',
  })
}
