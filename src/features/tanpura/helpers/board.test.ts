import { describe, expect, it } from 'vitest'
import { boardStrings } from './board'

const labels = (firstString: 'P' | 'm' | 'N') => boardStrings(firstString).map((string) => string.swara.label)

describe('boardStrings', () => {
  it('AC6: is four strings in the order they are plucked: the first string, Sa, Sa and the low Sa', () => {
    expect(labels('P')).toEqual(['Pa', 'Sa', 'Sa', 'Sa'])
  })

  it('AC6: the first and the last string are in the mandra saptak, whichever the first string is', () => {
    const mandra = (firstString: 'P' | 'm' | 'N') => boardStrings(firstString).map((string) => string.mandra)
    expect(mandra('P')).toEqual([true, false, false, true])
    expect(mandra('m')).toEqual([true, false, false, true])
    expect(mandra('N')).toEqual([true, false, false, true])
  })

  it('AC6: numbers the strings by their place, from the first plucked', () => {
    expect(boardStrings('P').map((string) => string.place)).toEqual([0, 1, 2, 3])
  })

  it('AC10: the first label is the first string chosen, and the other three do not change', () => {
    expect(labels('m')).toEqual(['Ma', 'Sa', 'Sa', 'Sa'])
    expect(labels('N')).toEqual(['Ni', 'Sa', 'Sa', 'Sa'])
  })
})
