import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { LANGUAGE, type Language } from '@/constants'
import { addMessages, setLanguage } from '@/services/i18n'
import { useMessages } from './useMessages'

const english = { inTune: 'In tune', notUsed: '{{swara}} is not used in {{raga}}.', onlyEnglish: 'Only in English' }
const hindi = { inTune: 'सुर में', notUsed: '{{raga}} में {{swara}} नहीं लगता।' } as typeof english
const TEST_MESSAGES = addMessages('use-messages-test', { [LANGUAGE.ENGLISH]: english, [LANGUAGE.HINDI]: hindi })

function Say({ name, values }: { name: keyof typeof english; values?: Record<string, string> }) {
  return useMessages(TEST_MESSAGES)(name, values)
}

function said(language: Language, name: keyof typeof english, values?: Record<string, string>): string {
  setLanguage(language)
  return renderToStaticMarkup(createElement(Say, { name, values }))
}

beforeEach(() => vi.stubGlobal('document', { documentElement: { lang: '' } }))

describe('useMessages', () => {
  it('AC1: says a message in the language chosen', () => {
    expect(said(LANGUAGE.ENGLISH, 'inTune')).toBe('In tune')
    expect(said(LANGUAGE.HINDI, 'inTune')).toBe('सुर में')
  })

  it('AC8: each language puts the values in its own order', () => {
    expect(said(LANGUAGE.ENGLISH, 'notUsed', { swara: 'Ma', raga: 'Yaman' })).toBe('Ma is not used in Yaman.')
    expect(said(LANGUAGE.HINDI, 'notUsed', { swara: 'म', raga: 'यमन' })).toBe('यमन में म नहीं लगता।')
  })

  it('AC15: a message missing from Hindi is said in English', () => {
    expect(said(LANGUAGE.HINDI, 'onlyEnglish')).toBe('Only in English')
  })

  it('AC13, AC15: an unknown message is a type error, and its name is never shown', () => {
    function Wrong() {
      // @ts-expect-error AC13: 'noSuchMessage' is not one of this set's messages.
      return useMessages(TEST_MESSAGES)('noSuchMessage')
    }
    setLanguage(LANGUAGE.HINDI)
    expect(renderToStaticMarkup(createElement(Wrong))).toBe('')
  })
})
