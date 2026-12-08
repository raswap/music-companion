import { RAGAS } from '@/domain'
import { useMessages } from '@/hooks/useMessages'
import type { RagaSummary } from '../helpers/raga-card'

/** The raga card's text, in the language in use. */
export interface RagaWords {
  /** The name of the tab list, for assistive technology. */
  label: string
  /** One tab per raga, in the order of the raga list. */
  tabs: Array<{ id: string; name: string }>
  name: string
  /** The time of day and the thaat, on one line. */
  when: string
  arohaTitle: string
  avarohaTitle: string
  /** The vadi and the samvadi, on one line. */
  vadi: string
  description: string
}

/**
 * Turns the message names in a raga summary into words, and again whenever the language changes.
 * Time: O(r) in the ragas, for the tabs. Space: O(r).
 */
export function useRagaWords({ name, time, thaat, vadi, samvadi, description }: RagaSummary): RagaWords {
  const say = useMessages('raga')
  const music = useMessages('music')
  return {
    label: say('label'),
    tabs: RAGAS.map((raga) => ({ id: raga.id, name: music(raga.words.name) })),
    name: music(name),
    when: say('when', { time: music(time), thaat: music(thaat) }),
    arohaTitle: say('aroha'),
    avarohaTitle: say('avaroha'),
    vadi: say('vadiSamvadi', { vadi: music(vadi), samvadi: music(samvadi) }),
    description: music(description),
  }
}
