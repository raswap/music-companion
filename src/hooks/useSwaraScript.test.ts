import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { LANGUAGE, type Language } from '@/constants'
import { SWARA_BY_ID, type SwaraId } from '@/domain'
import { setLanguage } from '@/services/i18n'
import { useSwaraScript } from './useSwaraScript'

/** Writes one swara as a component would: its text, then the mark it asks for. */
function Written({ id }: { id: SwaraId }) {
  const written = useSwaraScript()(SWARA_BY_ID[id])
  return `${written.text}|${written.mark}`
}

function rendered(language: Language, id: SwaraId): string {
  setLanguage(language)
  return renderToStaticMarkup(createElement(Written, { id }))
}

// Choosing a language marks the page, and there is no page in a unit test.
beforeEach(() => vi.stubGlobal('document', { documentElement: { lang: '' } }))

describe('useSwaraScript (swara script spec)', () => {
  it('AC5: writes a swara in Latin while the interface is in English', () => {
    expect(rendered(LANGUAGE.ENGLISH, 'r')).toBe('Re♭|shuddh')
  })

  it('AC1, AC4: writes it in Devanagari, with its mark, while the interface is in Hindi', () => {
    expect(rendered(LANGUAGE.HINDI, 'r')).toBe('रे|komal')
    expect(rendered(LANGUAGE.HINDI, 'M')).toBe('म|tivra')
  })

  it('AC6: follows the language when it is changed back', () => {
    rendered(LANGUAGE.HINDI, 'S')
    expect(rendered(LANGUAGE.ENGLISH, 'S')).toBe('Sa|shuddh')
  })
})
