import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { LANGUAGE, type Language } from '@/constants'
import { RAGAS, YAMAN, type Raga, type SwaraId } from '@/domain'
import { setLanguage } from '@/services/i18n'
import { RagaAlert } from './RagaAlert'

const TODI = RAGAS.find((raga) => raga.id === 'todi') as Raga

// Choosing a language marks the page, and there is no page in a unit test.
vi.stubGlobal('document', { documentElement: { lang: '' } })

function render(raga: Raga, varjitSwara: SwaraId | null, language: Language = LANGUAGE.ENGLISH) {
  setLanguage(language)
  return renderToStaticMarkup(createElement(RagaAlert, { raga, varjitSwara }))
}
/** The text of the alert, or null when there is none. */
const alert = (html: string) => html.match(/<[^>]*role="alert"[^>]*>([^<]*)</)?.[1] ?? null

describe('RagaAlert', () => {
  it('AC10: is an alert naming the varjit swara and the one to sing in its place', () => {
    expect(alert(render(YAMAN, 'm'))).toBe('Ma is varjit in Yaman. Use tivra Ma.')
    expect(alert(render(TODI, 'D'))).toBe('Dha is varjit in Todi. Use komal Dha.')
  })

  it('AC10: says only that the swara is not used when the raga has none with its letter', () => {
    const noMa: Raga = { ...YAMAN, allowed: ['S', 'R', 'G', 'P', 'D', 'N'] }
    expect(alert(render(noMa, 'm'))).toBe('Ma is not used in Yaman.')
  })

  it('AC11: shows nothing at all when no varjit swara is held', () => {
    expect(render(YAMAN, null)).toBe('')
  })

  it('AC13: says the same in Hindi', () => {
    expect(alert(render(YAMAN, 'm', LANGUAGE.HINDI))).toBe('यमन में म वर्जित है। तीव्र म लगाइए।')
    expect(alert(render(TODI, 'R', LANGUAGE.HINDI))).toBe('तोड़ी में रे वर्जित है। कोमल रे लगाइए।')
    const noMa: Raga = { ...YAMAN, allowed: ['S', 'R', 'G', 'P', 'D', 'N'] }
    expect(alert(render(noMa, 'm', LANGUAGE.HINDI))).toBe('यमन में म नहीं लगता।')
  })
})
