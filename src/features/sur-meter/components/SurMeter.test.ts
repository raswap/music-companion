import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { INTONATION, LANGUAGE, type Intonation, type Language } from '@/constants'
import { SWARA_BY_ID, type SwaraId, type SwaraReading } from '@/domain'
import { setLanguage } from '@/services/i18n'
import { METER_STATE } from '../constants/meter'
import { SurMeter } from './SurMeter'

function reading(id: SwaraId, cents: number): SwaraReading {
  const swara = SWARA_BY_ID[id]
  return { swara, octave: 0, saptak: 'madhya', cents, frequency: 173.24, centsFromSa: swara.cents + cents }
}

// The tables below render while the file loads, and choosing a language marks the page.
vi.stubGlobal('document', { documentElement: { lang: '' } })

function render(listening: boolean, id?: SwaraId, cents = 0, intonation: Intonation | null = null, language: Language = LANGUAGE.ENGLISH) {
  setLanguage(language)
  return renderToStaticMarkup(createElement(SurMeter, { listening, reading: id ? reading(id, cents) : null, intonation }))
}
/** The same, with the interface in Hindi. */
const hindi = (listening: boolean, id?: SwaraId, cents = 0, intonation: Intonation | null = null) =>
  render(listening, id, cents, intonation, LANGUAGE.HINDI)
const status = (html: string) => html.match(/<p[^>]*role="status"[^>]*>([^<]*)</)?.[1]


/** Text of the element marked `data-part="name"`, or null when it is not rendered. */
function part(html: string, name: string): string | null {
  const match = html.match(new RegExp(`<[^>]*data-part="${name}"[^>]*>([^<]*)<`))
  return match ? match[1] : null
}
const attribute = (html: string, name: string) => html.match(new RegExp(`${name}="([^"]*)"`))?.[1] ?? null
/** The opening tag of the element marked `data-part="name"`. */
const tag = (html: string, name: string) => html.match(new RegExp(`<[^>]*data-part="${name}"[^>]*>`))?.[0] ?? null

describe('SurMeter', () => {
  it.each([
    ['AC1', METER_STATE.PAUSED, 'Paused', render(false)],
    ['AC2', METER_STATE.SILENT, 'Listening', render(true)],
    ['AC3', METER_STATE.IN_TUNE, 'In tune', render(true, 'G', 4, INTONATION.IN_TUNE)],
    ['AC4', METER_STATE.SLIGHTLY_OFF, 'Slightly sharp', render(true, 'G', 24, INTONATION.SLIGHTLY_OFF)],
    ['AC5', METER_STATE.OFF, 'Flat', render(true, 'G', -44, INTONATION.OFF)],
    ['AC6', METER_STATE.OUT_OF_RAGA, 'Out of raga', render(true, 'm', 3, INTONATION.OUT_OF_RAGA)],
  ])('%s: state %s shows the pill "%s"', (_criterion, state, pill, html) => {
    expect(attribute(html, 'data-state')).toBe(state)
    expect(part(html, 'pill')).toBe(pill)
  })

  it.each([
    ['रुका हुआ', hindi(false)],
    ['सुन रहा है', hindi(true)],
    ['सुर में', hindi(true, 'G', 4, INTONATION.IN_TUNE)],
    ['थोड़ा चढ़ा', hindi(true, 'G', 24, INTONATION.SLIGHTLY_OFF)],
    ['थोड़ा उतरा', hindi(true, 'G', -24, INTONATION.SLIGHTLY_OFF)],
    ['चढ़ा', hindi(true, 'G', 44, INTONATION.OFF)],
    ['उतरा', hindi(true, 'G', -44, INTONATION.OFF)],
    ['राग से बाहर', hindi(true, 'm', 3, INTONATION.OUT_OF_RAGA)],
  ])('AC19: in Hindi the pill reads "%s"', (pill, html) => {
    expect(part(html, 'pill')).toBe(pill)
  })

  it('AC7: shows the Latin label and the Devanagari name with its form', () => {
    const tivra = render(true, 'M', 4, INTONATION.IN_TUNE)
    expect(part(tivra, 'swara')).toBe('Ma♯')
    expect(part(tivra, 'devanagari')).toBe('म')
    expect(tag(tivra, 'devanagari')).toContain('data-form="tivra"')

    const komal = render(true, 'r', 0, INTONATION.IN_TUNE)
    expect(part(komal, 'swara')).toBe('Re♭')
    expect(part(komal, 'devanagari')).toBe('रे')
    expect(tag(komal, 'devanagari')).toContain('data-form="komal"')

    expect(tag(render(true, 'G', 0, INTONATION.IN_TUNE), 'devanagari')).toContain('data-form="shuddh"')
  })

  it('AC7: shows no swara when paused or silent', () => {
    ;[render(false), render(true)].forEach((html) => {
      expect(part(html, 'swara')).toBeNull()
      expect(part(html, 'devanagari')).toBeNull()
    })
  })

  it('AC8: shows the frequency to one decimal place and the saptak', () => {
    expect(part(render(true, 'G', 4, INTONATION.IN_TUNE), 'reading')).toBe('173.2 Hz · madhya')
  })

  it('AC22: the line beside the dial is there in every state, and empty with no reading', () => {
    ;[render(true), render(false)].forEach((html) => {
      expect(tag(html, 'reading')).not.toBeNull()
      expect(part(html, 'reading')).toBe('')
    })
  })

  it('AC23: the line under the dial is there in every state, with the hint inside it', () => {
    const states = [render(false), render(true), render(true, 'G', 4, INTONATION.IN_TUNE), render(true, 'm', 3, INTONATION.OUT_OF_RAGA)]
    states.forEach((html) => expect(tag(html, 'line')).not.toBeNull())
    const off = render(true, 'G', 24, INTONATION.SLIGHTLY_OFF)
    expect(off.indexOf('data-part="hint"')).toBeGreaterThan(off.indexOf('data-part="line"'))
  })

  it('AC23: what the page hands the meter is shown in the line under the dial', () => {
    setLanguage(LANGUAGE.ENGLISH)
    const notice = createElement('span', { 'data-part': 'notice' }, 'from the page')
    const html = renderToStaticMarkup(createElement(SurMeter, { listening: true, reading: null, intonation: null, notice }))
    expect(part(html, 'notice')).toBe('from the page')
    expect(html.indexOf('data-part="notice"')).toBeGreaterThan(html.indexOf('data-part="line"'))
  })

  it('AC19, AC20: in Hindi the saptak is named in Hindi and the figures keep Latin digits', () => {
    const html = hindi(true, 'G', 4, INTONATION.IN_TUNE)
    expect(part(html, 'reading')).toBe('173.2 Hz · मध्य')
    expect(part(html, 'cents')).toBe('+4¢')
  })

  it('AC20: shows the swara in both scripts in both languages, the Devanagari marked as Hindi', () => {
    ;[render(true, 'M', 4, INTONATION.IN_TUNE), hindi(true, 'M', 4, INTONATION.IN_TUNE)].forEach((html) => {
      expect(part(html, 'swara')).toBe('Ma♯')
      expect(part(html, 'devanagari')).toBe('म')
      expect(tag(html, 'devanagari')).toContain('lang="hi"')
    })
  })

  it('AC9: shows the deviation in cents', () => {
    expect(part(render(true, 'G', 4, INTONATION.IN_TUNE), 'cents')).toBe('+4¢')
    expect(part(render(true, 'G', -44, INTONATION.OFF), 'cents')).toBe('-44¢')
  })

  it('AC10: turns the needle by the deviation', () => {
    expect(tag(render(true, 'G', 25, INTONATION.SLIGHTLY_OFF), 'needle')).toContain('rotate:45deg')
    expect(tag(render(true, 'G', -50, INTONATION.OFF), 'needle')).toContain('rotate:-90deg')
  })

  it('AC12: has no needle and no cents value when out of raga, paused or silent', () => {
    ;[render(true, 'm', 12, INTONATION.OUT_OF_RAGA), render(false), render(true)].forEach((html) => {
      expect(tag(html, 'needle')).toBeNull()
      expect(part(html, 'cents')).toBeNull()
    })
  })

  it('AC13, AC14: shows the hint when slightly off or off', () => {
    expect(part(render(true, 'G', 24, INTONATION.SLIGHTLY_OFF), 'hint')).toBe('Ease down a little to settle on Ga.')
    expect(part(render(true, 'G', -44, INTONATION.OFF), 'hint')).toBe('Come up to Ga.')
  })

  it('AC13, AC14: the hint names the swara in full, not by its label', () => {
    expect(part(render(true, 'M', -24, INTONATION.SLIGHTLY_OFF), 'hint')).toBe('Ease up a little to settle on tivra Ma.')
    expect(part(render(true, 'r', 44, INTONATION.OFF), 'hint')).toBe('Come down to komal Re.')
  })

  it('AC19: in Hindi the hints read as in the wording table', () => {
    expect(part(hindi(true, 'G', 24, INTONATION.SLIGHTLY_OFF), 'hint')).toBe('ग पर टिकने के लिए थोड़ा नीचे आइए।')
    expect(part(hindi(true, 'M', -24, INTONATION.SLIGHTLY_OFF), 'hint')).toBe('तीव्र म पर टिकने के लिए थोड़ा ऊपर जाइए।')
    expect(part(hindi(true, 'G', 44, INTONATION.OFF), 'hint')).toBe('नीचे ग पर आइए।')
    expect(part(hindi(true, 'r', -44, INTONATION.OFF), 'hint')).toBe('ऊपर कोमल रे पर जाइए।')
  })

  it('AC15: shows no hint in any other state', () => {
    const quiet = [render(true, 'G', 4, INTONATION.IN_TUNE), render(true, 'm', 3, INTONATION.OUT_OF_RAGA), render(false), render(true)]
    quiet.forEach((html) => expect(part(html, 'hint')).toBeNull())
  })

  it('AC16: is a group with a status region that names the swara and the state, not the cents', () => {
    const html = render(true, 'M', 4, INTONATION.IN_TUNE)
    expect(html).toMatch(/^<div[^>]*role="group"[^>]*aria-label="Sur meter"/)
    expect(status(html)).toBe('tivra Ma, In tune')
    expect(html).toMatch(/<svg[^>]*aria-hidden="true"/)
  })

  it('AC16: with no swara the status is the pill text alone', () => {
    expect(status(render(true))).toBe('Listening')
    expect(status(render(false))).toBe('Paused')
  })

  it('AC19: in Hindi the group and the status region are in Hindi', () => {
    const html = hindi(true, 'M', 4, INTONATION.IN_TUNE)
    expect(html).toMatch(/^<div[^>]*role="group"[^>]*aria-label="सुर मीटर"/)
    expect(status(html)).toBe('तीव्र म, सुर में')
    expect(status(hindi(false))).toBe('रुका हुआ')
  })
})
