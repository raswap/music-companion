import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { RAGAS, YAMAN, type Raga } from '@/domain'
import { RagaCard } from './RagaCard'

const TODI = RAGAS.find((raga) => raga.id === 'todi') as Raga
const render = (raga: Raga) => renderToStaticMarkup(createElement(RagaCard, { raga, onChange: () => {} }))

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
    expect(tabs(html).map((tab) => tab.replace(/^.*>/, ''))).toEqual(RAGAS.map((raga) => raga.name))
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
  })

  it('AC8: shows the description', () => {
    expect(part(render(YAMAN), 'description')).toBe(YAMAN.description)
  })

  it('AC12 and the strip: below md only the tabs and the aroha are shown', () => {
    const html = render(YAMAN)
    const hiddenBelowMd = (name: string) => (html.match(new RegExp(`<[^>]*data-part="${name}"[^>]*>`))?.[0] ?? '').includes('hidden')
    expect(['name', 'when', 'avaroha', 'vadi', 'description'].map(hiddenBelowMd)).toEqual([true, true, true, true, true])
    expect(hiddenBelowMd('aroha')).toBe(false)
  })
})
