import { SWARA_NAME, swaraToUseInstead, type MusicMessage, type Raga, type SwaraId } from '@/domain'
import type { MessageName } from '@/services/i18n'

/**
 * What the alert says while a varjit swara is held, as the name of a
 * message and the music messages for its places. Specified in
 * docs/specs/raga-card.md.
 */
export interface RagaAlertView {
  message: MessageName<'raga'>
  swara: MusicMessage
  raga: MusicMessage
  /** The swara to sing in its place; null when the raga has none with the same letter. */
  instead: MusicMessage | null
}

/** The alert for a held varjit swara; null when none is held. */
export function describeAlert(raga: Raga, varjit: SwaraId | null): RagaAlertView | null {
  if (!varjit) return null
  const instead = swaraToUseInstead(raga, varjit)
  return {
    message: instead ? 'varjitUseInstead' : 'notUsed',
    swara: SWARA_NAME[varjit],
    raga: raga.words.name,
    instead: instead && SWARA_NAME[instead],
  }
}
