import { BASE_NOTE_MENU, SA_OCTAVES, type SaSetting } from '@/domain'
import { FINE_RANGE } from '../data/ranges'

/** Whether a value read back from storage is a Sa the control can show: one of its notes, its octaves and its fine tunings. */
const isOffered = ({ note, octave, fineCents }: Partial<SaSetting>): boolean =>
  BASE_NOTE_MENU.includes(note as SaSetting['note']) &&
  SA_OCTAVES.includes(octave as (typeof SA_OCTAVES)[number]) &&
  Number.isInteger(fineCents) &&
  (fineCents as number) >= FINE_RANGE.min &&
  (fineCents as number) <= FINE_RANGE.max

/** The Sa a saved text stands for; null when there is none, it cannot be read, or the control does not offer it. */
export function parseSavedSa(text: string | null): SaSetting | null {
  try {
    const saved = JSON.parse(text ?? 'null') as Partial<SaSetting> | null
    if (!saved || typeof saved !== 'object' || !isOffered(saved)) return null
    return { note: saved.note as SaSetting['note'], octave: saved.octave as number, fineCents: saved.fineCents as number }
  } catch {
    return null // the saved text was not JSON
  }
}
