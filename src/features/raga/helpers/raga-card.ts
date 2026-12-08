import { RAGA_TIME, type RagaTime } from '@/constants'
import { SWARA_BY_ID, type Raga, type SwaraId, type SwaraReading } from '@/domain'

type Swara = SwaraReading['swara']

const TIME_IN_WORDS: Record<RagaTime, string> = {
  [RAGA_TIME.LATE_MORNING]: 'Late morning',
  [RAGA_TIME.EVENING]: 'Evening',
}

/** What the raga card says about a raga. Specified in docs/specs/raga-card.md. */
export interface RagaSummary {
  name: string
  time: string
  thaat: string
  aroha: Swara[]
  avaroha: Swara[]
  vadi: Swara
  samvadi: Swara
  description: string
}

/** Time: O(n) in the ids. Space: O(n). */
const swaras = (ids: readonly SwaraId[]) => ids.map((id) => SWARA_BY_ID[id])

/** Time: O(n) in the steps of the aroha and avaroha. Space: O(n). */
export function describeRaga(raga: Raga): RagaSummary {
  return {
    name: raga.name,
    time: TIME_IN_WORDS[raga.time],
    thaat: `${raga.thaat} thaat`,
    aroha: swaras(raga.aroha),
    avaroha: swaras(raga.avaroha),
    vadi: SWARA_BY_ID[raga.vadi],
    samvadi: SWARA_BY_ID[raga.samvadi],
    description: raga.description,
  }
}

/** What the alert says while a varjit swara is held; null when there is nothing to say. */
export function alertText(raga: Raga, varjit: SwaraId | null): string | null {
  if (!varjit) return null
  return raga.hints[varjit] ?? `${SWARA_BY_ID[varjit].name} is not used in ${raga.name}.`
}
