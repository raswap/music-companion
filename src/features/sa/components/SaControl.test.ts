import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { LANGUAGE, type Language } from '@/constants'
import { DEFAULT_SA, saToHz, type SaSetting } from '@/domain'
import { setLanguage } from '@/services/i18n'
import { VOICE } from '../constants/sa'
import { SaControl } from './SaControl'

// Choosing a language marks the page, and there is no page in a unit test.
vi.stubGlobal('document', { documentElement: { lang: '' } })

function render(sa: SaSetting = DEFAULT_SA, heardHz: number | null = null, language: Language = LANGUAGE.ENGLISH) {
  setLanguage(language)
  return renderToStaticMarkup(createElement(SaControl, { sa, onChange: () => {}, heardHz }))
}

/** The opening tag of the first element that has this attribute, and the text straight after it. */
const element = (html: string, attribute: string) => html.match(new RegExp(`(<[^>]*${attribute}[^>]*>)([^<]*)`)) ?? ['', '', '']
const tag = (html: string, attribute: string) => element(html, attribute)[1]
const text = (html: string, attribute: string) => element(html, attribute)[2]
/** Each matching element's opening tag and the text straight after it. */
const all = (html: string, pattern: string) => [...html.matchAll(new RegExp(`(<${pattern}[^>]*>)([^<]*)`, 'g'))]
const A2_SHARP_12: SaSetting = { note: 'A', octave: 2, fineCents: 12 }
const HEARD = saToHz({ note: 'G#', octave: 3, fineCents: 0 })

describe('SaControl', () => {
  it('is a region named "Sa"', () => {
    expect(render()).toMatch(/^<div[^>]*role="region"/)
    expect(render()).toContain('>Sa</h2>')
  })

  it('AC1: the note is a choice of one of twelve, from A up to G#, each with its harmonium name', () => {
    const html = render()
    expect(text(html, 'data-slot="select-label"')).toBe('Note')
    const options = all(html, 'option')
    expect(options.map(([, , name]) => name)).toEqual([
      'A · Safed 6', 'A# · Kali 5', 'B · Safed 7', 'C · Safed 1', 'C# · Kali 1', 'D · Safed 2',
      'D# · Kali 2', 'E · Safed 3', 'F · Safed 4', 'F# · Kali 3', 'G · Safed 5', 'G# · Kali 4',
    ])
    expect(options.filter(([, opening]) => opening.includes('selected')).map(([, , name]) => name)).toEqual(['C# · Kali 1'])
  })

  it('AC2: the octave is a choice of one of 2, 3 and 4, named by the word shown above it', () => {
    const html = render(A2_SHARP_12)
    const name = tag(html, 'role="radiogroup"').match(/aria-labelledby="([^"]*)"/)?.[1]
    expect(text(html, `id="${name}"`)).toBe('Octave')
    const radios = all(html, '[^>]*role="radio"')
    expect(radios.map(([, , label]) => label)).toEqual(['2', '3', '4'])
    expect(radios.map(([, opening]) => opening.includes('aria-checked="true"'))).toEqual([true, false, false])
  })

  it('AC3: one line shows the Sa in use and its frequency', () => {
    expect(text(render(), 'data-part="line"')).toBe('C#3 · 138.6 Hz')
    expect(text(render(A2_SHARP_12), 'data-part="line"')).toBe('A2 +12¢ · 110.8 Hz')
  })

  it('AC5: while a pitch within range is heard the voice button can be pressed, and the line under it is empty', () => {
    const html = render(DEFAULT_SA, HEARD)
    expect(text(html, 'data-part="voice"')).toBe('Set Sa from my voice')
    expect(tag(html, 'data-part="voice"')).not.toContain('aria-disabled="true"')
    expect(text(html, 'data-part="hint"')).toBe('')
    expect(tag(html, 'role="region"')).toContain(`data-voice="${VOICE.IN_RANGE}"`)
  })

  it('AC6: with nothing heard the button is disabled, keeps the keyboard\'s focus, and a line says what to do', () => {
    const html = render()
    expect(tag(html, 'data-part="voice"')).toContain('aria-disabled="true"')
    expect(tag(html, 'data-part="voice"')).not.toMatch(/\sdisabled=""/)
    expect(tag(html, 'data-part="voice"')).not.toContain('title=')
    expect(text(html, 'data-part="hint"')).toBe('Start listening and sing your Sa.')
    expect(tag(html, 'role="region"')).toContain(`data-voice="${VOICE.SILENT}"`)
  })

  it('AC6: the line is tied to the button, so a screen reader says why it is disabled', () => {
    const html = render()
    const described = tag(html, 'data-part="voice"').match(/aria-describedby="([^"]*)"/)?.[1]
    expect(described).toBeTruthy()
    expect(tag(html, 'data-part="hint"')).toContain(`id="${described}"`)
  })

  it('AC6: a pitch out of range is treated the same, and is told apart by its state', () => {
    const html = render(DEFAULT_SA, saToHz({ note: 'C', octave: 5, fineCents: 0 }))
    expect(tag(html, 'data-part="voice"')).toContain('aria-disabled="true"')
    expect(text(html, 'data-part="hint"')).toBe('Start listening and sing your Sa.')
    expect(tag(html, 'role="region"')).toContain(`data-voice="${VOICE.OUT_OF_RANGE}"`)
  })

  it('AC7: the fine tuning is under "Fine tuning", closed until opened: a slider from -50 to +50 with its value shown and spoken', () => {
    const html = render(A2_SHARP_12)
    expect(html.match(/<details[^>]*>/)?.[0]).not.toContain('open')
    const section = html.slice(html.indexOf('<details'))
    expect(section).toMatch(/<summary[^>]*>Fine tuning/)
    expect(text(section, 'data-slot="slider-label"')).toBe('Cents')
    expect(text(section, 'data-slot="slider-value"')).toBe('+12¢')
    const slider = tag(section, 'type="range"')
    expect(slider).toContain('aria-valuetext="+12¢"')
    expect(slider).toContain('min="-50"')
    expect(slider).toContain('max="50"')
  })

  it('AC10: the line with the Sa is a box of fixed width with its figures set to the right, so a longer Sa moves nothing', () => {
    const line = tag(render(A2_SHARP_12), 'data-part="line"').match(/class="([^"]*)"/)?.[1].split(' ') ?? []
    expect(line).toEqual(expect.arrayContaining(['w-44', 'shrink-0', 'text-right', 'tabular-nums']))
  })

  it('AC10: the line with the Sa and the line under the button are there in every state', () => {
    const states = [render(), render(DEFAULT_SA, HEARD), render(A2_SHARP_12, 30)]
    expect(states.every((html) => html.includes('data-part="line"') && html.includes('data-part="hint"'))).toBe(true)
  })

  it('AC11: is in Hindi once Hindi is chosen; note letters and figures stay as they are', () => {
    const html = render(A2_SHARP_12, null, LANGUAGE.HINDI)
    expect(html).toContain('>सा</h2>')
    expect(text(html, 'data-slot="select-label"')).toBe('पट्टी')
    expect(all(html, 'option').map(([, , name]) => name).slice(0, 2)).toEqual(['A · सफ़ेद 6', 'A# · काली 5'])
    expect(text(html, 'data-part="voice"')).toBe('गाकर सा चुनें')
    expect(text(html, 'data-part="hint"')).toBe('सुनना शुरू करें और अपना सा गाएँ।')
    expect(html).toMatch(/<summary[^>]*>बारीक मिलान/)
    expect(text(html, 'data-part="line"')).toBe('A2 +12¢ · 110.8 Hz')
  })
})
