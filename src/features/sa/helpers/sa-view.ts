import { BASE_NOTE_MENU, SA_OCTAVES, formatCents, formatSa, hzToSa, saToHz, type SaSetting } from '@/domain'
import type { MessageName } from '@/services/i18n'
import { VOICE, type Voice } from '../constants/sa'

type Note = SaSetting['note']
/** The name of a message in the `sa` group of the locale files. */
export type SaMessage = MessageName<'sa'>

/**
 * What the Sa control shows, with its text as figures that read the same
 * in both languages or as the names of messages; the control's hook
 * turns the names into words. Specified in docs/specs/sa.md.
 */
export interface SaView {
  /** The Sa as written: "C#3", or "C#3 +12¢" when it is fine tuned. */
  sa: string
  /** Its frequency in hertz, to one decimal place. */
  hertz: string
  /** The fine tuning as shown beside its slider: "+12¢". */
  fine: string
  voice: Voice
  /** The Sa that the pitch being heard would set; null when nothing within range is heard. */
  captured: SaSetting | null
  /** The message under the voice button while there is nothing to capture. */
  hint: SaMessage | null
}

/** Each note's key on a harmonium, the name most students know their Sa by: white keys count from C, black keys from C#. */
const HARMONIUM_KEY: Record<Note, { message: SaMessage; number: number }> = {
  C: { message: 'whiteKey', number: 1 },
  'C#': { message: 'blackKey', number: 1 },
  D: { message: 'whiteKey', number: 2 },
  'D#': { message: 'blackKey', number: 2 },
  E: { message: 'whiteKey', number: 3 },
  F: { message: 'whiteKey', number: 4 },
  'F#': { message: 'blackKey', number: 3 },
  G: { message: 'whiteKey', number: 5 },
  'G#': { message: 'blackKey', number: 4 },
  A: { message: 'whiteKey', number: 6 },
  'A#': { message: 'blackKey', number: 5 },
  B: { message: 'whiteKey', number: 7 },
}

/** The twelve notes in the order of the menu, each with the message and the number that name its harmonium key. */
export const NOTE_CHOICES = BASE_NOTE_MENU.map((note) => ({ note, ...HARMONIUM_KEY[note] }))

const isNote = (value: string): value is Note => value in HARMONIUM_KEY

/** The Sa a heard pitch would set; null for silence or for a pitch outside the octaves the control offers. */
function capturedSa(heardHz: number | null): SaSetting | null {
  if (heardHz === null || !(heardHz > 0)) return null
  const heard = hzToSa(heardHz)
  return SA_OCTAVES.includes(heard.octave as (typeof SA_OCTAVES)[number]) ? heard : null
}

const voiceOf = (heardHz: number | null, captured: SaSetting | null): Voice => {
  if (heardHz === null) return VOICE.SILENT
  return captured ? VOICE.IN_RANGE : VOICE.OUT_OF_RANGE
}

export function describeSa(sa: SaSetting, heardHz: number | null): SaView {
  const captured = capturedSa(heardHz)
  return {
    sa: formatSa(sa),
    hertz: saToHz(sa).toFixed(1),
    fine: formatCents(sa.fineCents),
    voice: voiceOf(heardHz, captured),
    captured,
    hint: captured ? null : 'singYourSa',
  }
}

/** One handler per control: each hands on the Sa with its own part replaced. `capture` hands on the Sa being heard, when there is one. */
export const saSetters = (sa: SaSetting, onChange: (sa: SaSetting) => void, captured: SaSetting | null) => ({
  note: (note: string) => {
    if (isNote(note)) onChange({ ...sa, note })
  },
  octave: (octave: number) => onChange({ ...sa, octave }),
  fineCents: (fineCents: number) => onChange({ ...sa, fineCents }),
  capture: () => {
    if (captured) onChange(captured)
  },
})
