import { useEffect } from 'react'
import type { Raga } from '@/domain'

/**
 * Gives the page the current raga's colours: the theme redefines the
 * `primary` and `secondary` tokens for the raga named in `data-raga` on
 * the root element, so no component has to know which raga it is.
 */
export function useRagaColours(raga: Raga): void {
  useEffect(() => {
    document.documentElement.dataset.raga = raga.id
  }, [raga.id])
}
