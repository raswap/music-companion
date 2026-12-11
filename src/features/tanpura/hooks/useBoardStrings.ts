import type { WrittenSwara } from '@/helpers/swara-script'
import { useSwaraScript } from '@/hooks/useSwaraScript'
import { boardStrings, type BoardString } from '../helpers/board'
import type { FirstString } from '../types'

/**
 * The board's four strings, each with its label written in the script of the language in use.
 * Time: O(s) in the strings, of which there are four. Space: O(s).
 */
export function useBoardStrings(firstString: FirstString): Array<BoardString & { written: WrittenSwara }> {
  const write = useSwaraScript()
  return boardStrings(firstString).map((string) => ({ ...string, written: write(string.swara) }))
}
