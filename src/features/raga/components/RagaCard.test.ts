import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { LANGUAGE, type Language } from '@/constants'
import { RAGAS, YAMAN, type Raga } from '@/domain'
import { setLanguage } from '@/services/i18n'
import { RagaCard } from './RagaCard'

const TODI = RAGAS.find((raga) => raga.id === 'todi') as Raga
// Choosing a language marks the page, and there is no page in a unit test.
vi.stubGlobal('document', { documentElement: { lang: '' } })

function render(raga: Raga, language: Language = LANGUAGE.ENGLISH) {
  setLanguage(language)
  return renderToStaticMarkup(createElement(RagaCard, { raga, onChange: () => {} }))
}

const tabs = (html: string) => html.match(/<button[^>]*role="tab"[^>]*>[^<]*/g) ?? []
const part = (html: string, name: string) => html.match(new RegExp(`data-part="${name}"[^>]*>([^<]*)<`))?.[1] ?? null
/** The swara labels inside the element marked `data-part="name"`. */
const steps = (html: string, name: string) => {
  const row = html.match(new RegExp(`<[^>]*data-part="${name}"[^>]*>(.*?)</div>`, 's'))?.[1] ?? ''
  return [...row.matchAll(/data-part="step"[^>]*>([^<]*)</g)].map((match) => match[1])
}

describe('RagaCard', () => {
  it('AC1: has a tab list named "Raga" with one tab per raga, in order', () => {
    const html = render(YAMAN)
    expect(html).toMatch(/role="tablist"[^>]*aria-label="Raga"|aria-label="Raga"[^>]*role="tablist"/)
    expect(tabs(html).map((tab) => tab.replace(/^.*>/, ''))).toEqual(['Yaman', 'Todi'])
  })

  it('AC1: the tab of the current raga is the selected one', () => {
    const selected = (html: string) => tabs(html).map((tab) => tab.includes('aria-selected="true"'))
    expect(selected(render(YAMAN))).toEqual([true, false])
    expect(selected(render(TODI))).toEqual([false, true])
  })

  it('AC5: shows the name, the time of day and the thaat', () => {
    const html = render(TODI)
    expect(part(html, 'name')).toBe('Todi')
    expect(part(html, 'when')).toBe('Late morning · Todi thaat')
  })

  it('AC6: shows the aroha and the avaroha as labels in order', () => {
    const html = render(YAMAN)
    expect(steps(html, 'aroha')).toEqual(['Ni', 'Re', 'Ga', 'Ma♯', 'Dha', 'Ni', 'Sa'])
    expect(steps(html, 'avaroha')).toEqual(['Sa', 'Ni', 'Dha', 'Pa', 'Ma♯', 'Ga', 'Re', 'Sa'])
  })

  it('AC7: names the vadi and the samvadi', () => {
    expect(part(render(YAMAN), 'vadi')).toBe('Vadi Ga · Samvadi Ni')
    expect(part(render(TODI), 'vadi')).toBe('Vadi komal Dha · Samvadi komal Ga')
  })

  it('AC8: shows the description', () => {
    expect(part(render(YAMAN), 'description')).toBe('All shuddh swaras with tivra Ma. Sampoorna, evening raga of the Kalyan thaat.')
  })

  it('AC13: in Hindi the tabs, the name, the time and the thaat are in Hindi', () => {
    const html = render(TODI, LANGUAGE.HINDI)
    expect(html).toMatch(/role="tablist"[^>]*aria-label="राग"|aria-label="राग"[^>]*role="tablist"/)
    expect(tabs(html).map((tab) => tab.replace(/^.*>/, ''))).toEqual(['यमन', 'तोड़ी'])
    expect(part(html, 'name')).toBe('तोड़ी')
    expect(part(html, 'when')).toBe('दिन का दूसरा प्रहर · तोड़ी थाट')
  })

  it('AC13: in Hindi the row titles, the vadi line and the description are in Hindi, and the scale stays in Latin labels', () => {
    const html = render(YAMAN, LANGUAGE.HINDI)
    expect(html).toContain('>आरोह<')
    expect(html).toContain('>अवरोह<')
    expect(part(html, 'vadi')).toBe('वादी ग · संवादी नि')
    expect(part(html, 'description')).toBe('सभी स्वर शुद्ध, म तीव्र। संपूर्ण जाति का, कल्याण थाट का शाम का राग।')
    expect(steps(html, 'aroha')).toEqual(['Ni', 'Re', 'Ga', 'Ma♯', 'Dha', 'Ni', 'Sa'])
  })

  it('AC12 and the strip: below md only the tabs and the aroha are shown', () => {
    const html = render(YAMAN)
    const hiddenBelowMd = (name: string) => (html.match(new RegExp(`<[^>]*data-part="${name}"[^>]*>`))?.[0] ?? '').includes('hidden')
    expect(['name', 'when', 'avaroha', 'vadi', 'description'].map(hiddenBelowMd)).toEqual([true, true, true, true, true])
    expect(hiddenBelowMd('aroha')).toBe(false)
  })
})
