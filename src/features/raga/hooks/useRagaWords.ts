import { RAGAS } from '@/domain'
import type { WrittenSwara } from '@/helpers/swara-script'
import { useMessages } from '@/hooks/useMessages'
import { useSwaraScript } from '@/hooks/useSwaraScript'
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
  /** The aroha's swaras in order, each written in the script of the language. */
  aroha: WrittenSwara[]
  avarohaTitle: string
  avaroha: WrittenSwara[]
  /** The vadi and the samvadi, on one line. */
  vadi: string
  description: string
}

/**
 * Turns the message names in a raga summary into words, and again whenever the language changes.
 * Time: O(r + s) in the ragas, for the tabs, and the steps of the aroha and avaroha. Space: O(r + s).
 */
export function useRagaWords({ name, time, thaat, aroha, avaroha, vadi, samvadi, description }: RagaSummary): RagaWords {
  const say = useMessages('raga')
  const music = useMessages('music')
  const write = useSwaraScript()
  return {
    label: say('label'),
    tabs: RAGAS.map((raga) => ({ id: raga.id, name: music(raga.words.name) })),
    name: music(name),
    when: say('when', { time: music(time), thaat: music(thaat) }),
    arohaTitle: say('aroha'),
    aroha: aroha.map(write),
    avarohaTitle: say('avaroha'),
    avaroha: avaroha.map(write),
    vadi: say('vadiSamvadi', { vadi: music(vadi), samvadi: music(samvadi) }),
    description: music(description),
  }
}
