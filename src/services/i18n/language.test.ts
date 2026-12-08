import { describe, expect, it } from 'vitest'
import { LANGUAGE } from '@/constants'
import { chooseLanguage } from './language'

describe('choosing the language', () => {
  it.each([
    [['hi'], LANGUAGE.HINDI],
    [['hi-IN', 'en-US'], LANGUAGE.HINDI],
    [['HI-in'], LANGUAGE.HINDI],
    [['en-US', 'hi-IN'], LANGUAGE.ENGLISH],
    [['mr-IN'], LANGUAGE.ENGLISH],
    [[], LANGUAGE.ENGLISH],
  ])('AC2: a first visit with the browser preferring %j is in %s', (preferred, expected) => {
    expect(chooseLanguage(null, preferred)).toBe(expected)
  })

  it('AC4: a saved choice wins over what the browser prefers', () => {
    expect(chooseLanguage(LANGUAGE.ENGLISH, ['hi-IN'])).toBe(LANGUAGE.ENGLISH)
    expect(chooseLanguage(LANGUAGE.HINDI, ['en-US'])).toBe(LANGUAGE.HINDI)
  })

  it.each(['fr', 'hi', '', 'toString'])('a saved value of %j is not a language, so AC2 applies', (saved) => {
    expect(chooseLanguage(saved, ['hi-IN'])).toBe(LANGUAGE.HINDI)
    expect(chooseLanguage(saved, ['en-GB'])).toBe(LANGUAGE.ENGLISH)
  })
})
