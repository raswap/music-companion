import type { SwaraForm } from '@/domain'

/**
 * Classes that draw the marks of Bhatkhande notation on a swara's name: a
 * line below a komal swara, a stroke above tivra Ma. They are drawn, not
 * typed, because the fonts have no glyphs for the Unicode marks. The sizes
 * are in em, so the same classes fit the dial and the ladder.
 */
export const SWARA_MARK: Record<SwaraForm, string> = {
  shuddh: '',
  komal: 'relative after:absolute after:inset-x-0 after:top-full after:h-mark-thin after:bg-current',
  tivra:
    'relative before:absolute before:bottom-full before:left-1/2 before:h-mark before:w-mark-thin before:-translate-x-1/2 before:bg-current',
}
