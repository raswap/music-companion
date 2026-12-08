import { RAGA_TIME_NAME, SWARA_BY_ID, SWARA_NAME, ragaById, type MusicMessage, type Raga, type SwaraId, type SwaraReading } from '@/domain'

type Swara = SwaraReading['swara']

/**
 * What the raga card says about a raga. Text is given as the names of
 * music messages; the card's hook turns them into words. Specified in
 * docs/specs/raga-card.md.
 */
export interface RagaSummary {
  name: MusicMessage
  time: MusicMessage
  thaat: MusicMessage
  aroha: Swara[]
  avaroha: Swara[]
  /** The message that names the vadi in full, for example "komal Dha". */
  vadi: MusicMessage
  samvadi: MusicMessage
  description: MusicMessage
}

/** Time: O(n) in the ids. Space: O(n). */
const swaras = (ids: readonly SwaraId[]) => ids.map((id) => SWARA_BY_ID[id])

/** Time: O(n) in the steps of the aroha and avaroha. Space: O(n). */
export function describeRaga(raga: Raga): RagaSummary {
  return {
    name: raga.words.name,
    time: RAGA_TIME_NAME[raga.time],
    thaat: raga.words.thaat,
    aroha: swaras(raga.aroha),
    avaroha: swaras(raga.avaroha),
    vadi: SWARA_NAME[raga.vadi],
    samvadi: SWARA_NAME[raga.samvadi],
    description: raga.words.description,
  }
}

/**
 * The handler for the card's tabs: given a raga's id, it hands that raga
 * to `onChange`. An id that is no raga is ignored.
 */
export const ragaChooser = (onChange: (raga: Raga) => void) => (id: string) => {
  const next = ragaById(id)
  if (next) onChange(next)
}

/** What the alert says while a varjit swara is held; null when there is nothing to say. */
export function alertText(raga: Raga, varjit: SwaraId | null): string | null {
  if (!varjit) return null
  return raga.hints[varjit] ?? `${SWARA_BY_ID[varjit].name} is not used in ${raga.name}.`
}
