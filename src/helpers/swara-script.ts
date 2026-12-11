import { LANGUAGE, type Language } from '@/constants'
import type { SwaraForm, SwaraReading } from '@/domain'

type Swara = SwaraReading['swara']

/** A swara as written in one script. Specified in docs/specs/swara-script.md. */
export interface WrittenSwara {
  text: string
  /**
   * The form whose Bhatkhande mark is drawn on the text: the line below for komal, the stroke above for
   * tivra. `shuddh` draws nothing, which is also the answer when the text says the form itself, as "Re♭" does.
   */
  mark: SwaraForm
}

const WRITE: Record<Language, (swara: Swara) => WrittenSwara> = {
  [LANGUAGE.ENGLISH]: (swara) => ({ text: swara.label, mark: 'shuddh' }),
  [LANGUAGE.HINDI]: (swara) => ({ text: swara.devanagari, mark: swara.form }),
}

/** How a swara is written where it is shown in one script: Latin in English, Devanagari in Hindi. */
export const writeSwara = (swara: Swara, language: Language): WrittenSwara => WRITE[language](swara)
