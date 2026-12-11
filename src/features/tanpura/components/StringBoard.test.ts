import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { LANGUAGE, type Language } from '@/constants'
import { setLanguage } from '@/services/i18n'
import type { FirstString } from '../types'
import { StringBoard } from './StringBoard'

// Choosing a language marks the page, and there is no page in a unit test.
vi.stubGlobal('document', { documentElement: { lang: '' } })

function render(firstString: FirstString, playing: boolean, language: Language = LANGUAGE.ENGLISH) {
  setLanguage(language)
  return renderToStaticMarkup(createElement(StringBoard, { firstString, playing }))
}

/** Each string's markup, in the order the board lists them. */
const strings = (html: string) => html.match(/<div[^>]*data-part="string".*?(?=<div[^>]*data-part="string"|$)/gs) ?? []
const text = (html: string, part: string) => html.match(new RegExp(`data-part="${part}"[^>]*>([^<]*)<`))?.[1] ?? null
/** The class names of one part of a string, whatever order its attributes come in. */
const classes = (html: string, part: string) =>
  html.match(new RegExp(`<div[^>]*data-part="${part}"[^>]*>`))?.[0].match(/class="([^"]*)"/)?.[1].split(' ') ?? []
/** The class names of a string's line, the part that is plucked. */
const line = (html: string) => classes(html, 'line')

describe('StringBoard', () => {
  it('AC6: shows four strings, each labelled with its swara, in the order they are plucked', () => {
    expect(strings(render('P', false)).map((string) => text(string, 'label'))).toEqual(['Pa', 'Sa', 'Sa', 'Sa'])
  })

  it('AC6: the first and the last label carry the mandra dot, and the two in the middle do not', () => {
    const dotted = strings(render('P', false)).map((string) => !classes(string, 'dot').includes('invisible'))
    expect(dotted).toEqual([true, false, false, true])
  })

  it('AC7: while the drone plays each string has its own turn in the round', () => {
    const turns = strings(render('P', true)).map((string) => line(string).filter((name) => name.startsWith('animate-pluck-')))
    expect(turns).toEqual([['animate-pluck-0'], ['animate-pluck-1'], ['animate-pluck-2'], ['animate-pluck-3']])
    expect(render('P', true)).toContain('data-playing="true"')
  })

  it('AC8: while it does not play the strings are at rest and dim', () => {
    const html = render('P', false)
    expect(html).toContain('data-playing="false"')
    expect(strings(html).every((string) => line(string).includes('opacity-40'))).toBe(true)
    expect(html).not.toContain('animate-pluck')
  })

  it('AC9: with reduced motion nothing moves, and the strings are lit while the drone plays', () => {
    const playing = strings(render('P', true)).map(line)
    expect(playing.every((names) => names.includes('motion-reduce:animate-none') && names.includes('motion-reduce:opacity-100'))).toBe(true)
    expect(render('P', false)).not.toContain('motion-reduce:opacity-100')
  })

  it('AC17: in Hindi the labels are in Devanagari, and the mandra dots stay where they were', () => {
    const board = strings(render('P', false, LANGUAGE.HINDI))
    expect(board.map((string) => text(string, 'label'))).toEqual(['प', 'सा', 'सा', 'सा'])
    expect(board.map((string) => !classes(string, 'dot').includes('invisible'))).toEqual([true, false, false, true])
    expect(strings(render('N', false, LANGUAGE.HINDI)).map((string) => text(string, 'label'))).toEqual(['नि', 'सा', 'सा', 'सा'])
  })

  it('AC16: every string has a column of the same fixed width, so a label in the other script moves no string', () => {
    const columns = strings(render('P', false)).map((string) => string.match(/^<div[^>]*class="([^"]*)"/)?.[1].split(' ') ?? [])
    expect(columns.every((names) => names.includes('w-10'))).toBe(true)
  })

  it('AC10: the first label is the first string chosen', () => {
    expect(strings(render('m', false)).map((string) => text(string, 'label'))).toEqual(['Ma', 'Sa', 'Sa', 'Sa'])
    expect(strings(render('N', true)).map((string) => text(string, 'label'))).toEqual(['Ni', 'Sa', 'Sa', 'Sa'])
  })

  it('AC7: is decoration, hidden from assistive technology, which hears the same from the controls', () => {
    expect(render('P', true)).toMatch(/^<div[^>]*aria-hidden="true"/)
  })
})
