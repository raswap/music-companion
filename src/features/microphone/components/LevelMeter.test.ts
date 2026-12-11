import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { LANGUAGE, type Language } from '@/constants'
import { setLanguage } from '@/services/i18n'
import { LevelMeter } from './LevelMeter'

// Choosing a language marks the page, and there is no page in a unit test.
vi.stubGlobal('document', { documentElement: { lang: '' } })

const HALF = 10 ** (-30 / 20)

function render(level: number, listening = true, language: Language = LANGUAGE.ENGLISH) {
  setLanguage(language)
  return renderToStaticMarkup(createElement(LevelMeter, { level, listening }))
}
/** The opening tag of the first element that has this attribute, and the text straight after it. */
const element = (html: string, attribute: string) => html.match(new RegExp(`(<[^>]*${attribute}[^>]*>)([^<]*)`)) ?? ['', '', '']
const tag = (html: string, attribute: string) => element(html, attribute)[1]
const text = (html: string, attribute: string) => element(html, attribute)[2]
const classes = (opening: string) => opening.match(/class="([^"]*)"/)?.[1].split(' ') ?? []

describe('LevelMeter', () => {
  it('AC5: is a meter with a name and a value from 0 to 100', () => {
    const meter = tag(render(HALF), 'role="meter"')
    expect(meter).toContain('aria-label="Microphone input level"')
    expect(meter).toContain('aria-valuemin="0"')
    expect(meter).toContain('aria-valuemax="100"')
    expect(meter).toContain('aria-valuenow="50"')
  })

  it('AC3: the bar is filled to the level by a scale, which lays nothing out again', () => {
    expect(tag(render(HALF), 'data-part="fill"')).toMatch(/style="scale:0\.5\d* 1"/)
    expect(tag(render(0), 'data-part="fill"')).toContain('style="scale:0 1"')
    expect(classes(tag(render(HALF), 'data-part="fill"'))).not.toContain('transition')
  })

  it('AC4: says "Mic level" when sound is arriving and "No input" when it is not', () => {
    expect(text(render(HALF), 'data-part="word"')).toBe('Mic level')
    expect(text(render(0), 'data-part="word"')).toBe('No input')
    expect(tag(render(0), 'data-part="level"')).toContain('data-quiet="true"')
    expect(tag(render(HALF), 'data-part="level"')).toContain('data-quiet="false"')
  })

  it('AC4: the word and the bar share a column of fixed width, so nothing slides when the word changes', () => {
    expect(classes(tag(render(HALF), 'data-part="level"'))).toEqual(expect.arrayContaining(['w-32', 'shrink-0']))
    expect(classes(tag(render(HALF), 'data-part="word"'))).toEqual(expect.arrayContaining(['h-4', 'truncate']))
  })

  it('AC5: is not a live region: it changes many times a second', () => {
    expect(render(HALF)).not.toMatch(/aria-live|role="status"|role="alert"/)
  })

  it('AC6: while not listening it keeps its place and is hidden', () => {
    expect(classes(tag(render(0, false), 'data-part="level"'))).toContain('invisible')
    expect(classes(tag(render(0, true), 'data-part="level"'))).not.toContain('invisible')
  })

  it('AC15: is in Hindi once Hindi is chosen', () => {
    expect(text(render(HALF, true, LANGUAGE.HINDI), 'data-part="word"')).toBe('माइक का स्तर')
    expect(text(render(0, true, LANGUAGE.HINDI), 'data-part="word"')).toBe('कोई आवाज़ नहीं आ रही')
    expect(tag(render(HALF, true, LANGUAGE.HINDI), 'role="meter"')).toContain('aria-label="माइक्रोफ़ोन इनपुट स्तर"')
  })
})
