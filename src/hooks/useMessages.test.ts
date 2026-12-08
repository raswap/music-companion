import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { LANGUAGE, type Language } from '@/constants'
import { LANGUAGE_TAG, i18n, setLanguage, type MessageGroup } from '@/services/i18n'
import { useMessages } from './useMessages'

type Values = Record<string, string>

// A group that exists only here: one message with places, and one that Hindi lacks.
const TEST_GROUP = 'useMessagesTest' as MessageGroup
i18n.addResourceBundle(LANGUAGE_TAG[LANGUAGE.ENGLISH], TEST_GROUP, { notUsed: '{{swara}} is not used in {{raga}}.', onlyEnglish: 'Only in English' })
i18n.addResourceBundle(LANGUAGE_TAG[LANGUAGE.HINDI], TEST_GROUP, { notUsed: '{{raga}} में {{swara}} नहीं लगता।' })

/** Says a message of the test group. Its names are not in en.json, so the types do not know them. */
function SayTest({ name, values }: { name: string; values?: Values }) {
  return (useMessages(TEST_GROUP) as (name: string, values?: Values) => string)(name, values)
}
const StartListening = () => useMessages('practice')('startListening')

function rendered(language: Language, element: ReturnType<typeof createElement>): string {
  setLanguage(language)
  return renderToStaticMarkup(element)
}

beforeEach(() => vi.stubGlobal('document', { documentElement: { lang: '' } }))

describe('useMessages', () => {
  it('AC1: says a message from the locale files in the language chosen', () => {
    expect(rendered(LANGUAGE.ENGLISH, createElement(StartListening))).toBe('Start listening')
    expect(rendered(LANGUAGE.HINDI, createElement(StartListening))).toBe('सुनना शुरू करें')
  })

  it('AC8: each language puts the values in its own order', () => {
    const element = createElement(SayTest, { name: 'notUsed', values: { swara: 'Ma', raga: 'Yaman' } })
    expect(rendered(LANGUAGE.ENGLISH, element)).toBe('Ma is not used in Yaman.')
    expect(rendered(LANGUAGE.HINDI, element)).toBe('Yaman में Ma नहीं लगता।')
  })

  it('AC15: a message missing from Hindi is said in English', () => {
    expect(rendered(LANGUAGE.HINDI, createElement(SayTest, { name: 'onlyEnglish' }))).toBe('Only in English')
  })

  it('AC13, AC15: an unknown message is a type error, and its name is never shown', () => {
    function Wrong() {
      // @ts-expect-error AC13: 'noSuchMessage' is not one of the practice group's messages.
      return useMessages('practice')('noSuchMessage')
    }
    expect(rendered(LANGUAGE.HINDI, createElement(Wrong))).toBe('')
  })

  it('AC13, AC15: an unknown group is a type error too, and shows nothing', () => {
    function Wrong() {
      // @ts-expect-error AC13: 'noSuchGroup' is not a group in en.json.
      return useMessages('noSuchGroup')('startListening')
    }
    expect(rendered(LANGUAGE.ENGLISH, createElement(Wrong))).toBe('')
  })
})
