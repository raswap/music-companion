import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { INTONATION, LANGUAGE, type Intonation, type Language } from '@/constants'
import { RAGAS, SWARA_BY_ID, YAMAN, type Raga, type SwaraId, type SwaraReading } from '@/domain'
import { setLanguage } from '@/services/i18n'
import { LADDER_BLOCK } from '../constants/ladder'
import { SargamLadder } from './SargamLadder'

const TODI = RAGAS.find((raga) => raga.id === 'todi') as Raga

function reading(id: SwaraId, cents = 0): SwaraReading {
  const swara = SWARA_BY_ID[id]
  return { swara, octave: 0, saptak: 'madhya', cents, frequency: 220, centsFromSa: swara.cents + cents }
}

// Choosing a language marks the page, and there is no page in a unit test.
vi.stubGlobal('document', { documentElement: { lang: '' } })

function render(raga: Raga, id?: SwaraId, intonation: Intonation | null = null, cents = 0, language: Language = LANGUAGE.ENGLISH) {
  setLanguage(language)
  return renderToStaticMarkup(createElement(SargamLadder, { raga, listening: true, reading: id ? reading(id, cents) : null, intonation }))
}

/** Each block's markup, in the order the ladder lists them. */
const items = (html: string) => html.match(/<div[^>]*role="listitem".*?(?=<div[^>]*role="listitem"|$)/gs) ?? []
const text = (html: string, part: string) => html.match(new RegExp(`data-part="${part}"[^>]*>([^<]*)<`))?.[1] ?? null
const attribute = (html: string, name: string) => html.match(new RegExp(`${name}="([^"]*)"`))?.[1] ?? null

describe('SargamLadder', () => {
  it('AC1, AC11: is a list named "Sargam ladder" with one item per block', () => {
    const html = render(YAMAN)
    expect(html).toMatch(/^<div[^>]*role="list"[^>]*aria-label="Sargam ladder"/)
    expect(items(html).map((item) => text(item, 'swara'))).toEqual(['Sa', 'Re', 'Ga', 'Ma♯', 'Pa', 'Dha', 'Ni', 'Sa'])
  })

  it('AC2: each block shows the Latin label and the Devanagari letter with its form', () => {
    const blocks = items(render(TODI))
    expect(blocks.map((item) => text(item, 'devanagari'))).toEqual(['सा', 'रे', 'ग', 'म', 'प', 'ध', 'नि', 'सा'])
    expect(blocks.map((item) => attribute(item, 'data-form'))).toEqual(['shuddh', 'komal', 'komal', 'tivra', 'shuddh', 'komal', 'shuddh', 'shuddh'])
  })

  it('AC3: a row on small screens that becomes a column, lowest at the bottom, from the md breakpoint', () => {
    // Each block is placed on the grid: by column on the row, by row on the column, counted from the top.
    const placed = (item: string, place: string) => new RegExp(`class="[^"]*(?<![\\w:-])${place}(?![\\w-])`).test(item)
    const blocks = items(render(YAMAN))
    const [lowerSa, upperSa] = [blocks[0] ?? '', blocks[7] ?? '']
    expect(placed(lowerSa, 'col-start-1') && placed(upperSa, 'col-start-15')).toBe(true)
    expect(placed(lowerSa, 'md:row-start-15') && placed(upperSa, 'md:row-start-1')).toBe(true)
  })

  it('AC4 to AC7: each block carries its state', () => {
    const states = (html: string) => items(html).map((item) => attribute(item, 'data-state'))
    expect(new Set(states(render(YAMAN)))).toEqual(new Set([LADDER_BLOCK.REST]))
    expect(states(render(YAMAN, 'G', INTONATION.IN_TUNE))[2]).toBe(LADDER_BLOCK.IN_TUNE)
    expect(states(render(YAMAN, 'G', INTONATION.OFF, 44))[2]).toBe(LADDER_BLOCK.OFF_PITCH)
    expect(states(render(YAMAN, 'm', INTONATION.OUT_OF_RAGA)).slice(3, 5)).toEqual([LADDER_BLOCK.VARJIT, LADDER_BLOCK.USE_INSTEAD])
  })

  it('AC6: an off-pitch block shows which way to move', () => {
    expect(text(items(render(YAMAN, 'G', INTONATION.OFF, 44))[2], 'arrow')).toBe('↓')
    expect(text(items(render(YAMAN, 'G', INTONATION.SLIGHTLY_OFF, -24))[2], 'arrow')).toBe('↑')
    expect(text(items(render(YAMAN, 'G', INTONATION.IN_TUNE))[2], 'arrow')).toBeNull()
  })

  it('AC7: the varjit block shows the swara and the word "varjit"', () => {
    const varjit = items(render(YAMAN, 'm', INTONATION.OUT_OF_RAGA))[3]
    expect(text(varjit, 'swara')).toBe('Ma')
    expect(text(varjit, 'note')).toBe('varjit')
    expect(text(items(render(YAMAN, 'G', INTONATION.IN_TUNE))[2], 'note')).toBeNull()
  })

  it('AC8: the block to use instead shows an arrow away from the varjit block', () => {
    expect(text(items(render(YAMAN, 'm', INTONATION.OUT_OF_RAGA))[4], 'arrow')).toBe('↑')
    expect(text(items(render(TODI, 'R', INTONATION.OUT_OF_RAGA))[1], 'arrow')).toBe('↓')
  })

  it('AC11: only the marked block is the current item', () => {
    const current = (html: string) => items(html).map((item) => attribute(item, 'aria-current'))
    expect(current(render(YAMAN)).filter(Boolean)).toEqual([])
    expect(current(render(YAMAN, 'G', INTONATION.IN_TUNE))).toEqual([null, null, 'true', null, null, null, null, null])
    expect(current(render(YAMAN, 'm', INTONATION.OUT_OF_RAGA)).filter(Boolean)).toEqual(['true'])
  })

  it('AC12: the pulse is switched off for reduced motion', () => {
    const lit = items(render(YAMAN, 'G', INTONATION.IN_TUNE))[2]
    expect(lit).toContain('animate-lit')
    expect(lit).toContain('motion-reduce:animate-none')
  })

  it('AC14: in Hindi the list and the varjit block are named in Hindi', () => {
    const html = render(YAMAN, 'm', INTONATION.OUT_OF_RAGA, 0, LANGUAGE.HINDI)
    expect(html).toMatch(/^<div[^>]*role="list"[^>]*aria-label="सरगम सीढ़ी"/)
    expect(text(items(html)[3], 'note')).toBe('वर्जित')
  })

  it('AC14: shows every swara in both scripts in both languages, the Devanagari marked as Hindi', () => {
    ;[render(YAMAN), render(YAMAN, undefined, null, 0, LANGUAGE.HINDI)].forEach((html) => {
      expect(items(html).map((item) => text(item, 'swara'))).toEqual(['Sa', 'Re', 'Ga', 'Ma♯', 'Pa', 'Dha', 'Ni', 'Sa'])
      expect(items(html).map((item) => text(item, 'devanagari'))).toEqual(['सा', 'रे', 'ग', 'म', 'प', 'ध', 'नि', 'सा'])
      expect(items(html).filter((item) => !/data-part="devanagari"[^>]*lang="hi"|lang="hi"[^>]*data-part="devanagari"/.test(item))).toEqual([])
    })
  })

  it('AC7 (stable layout): the strip for the varjit block is there in every state', () => {
    const states = [render(YAMAN), render(YAMAN, 'G', INTONATION.IN_TUNE), render(YAMAN, 'm', INTONATION.OUT_OF_RAGA)]
    states.forEach((html) => expect(html).toContain('data-part="strip"'))
  })

  it('AC7 (stable layout): each block is marked with its key, so a test can follow it', () => {
    const keys = (html: string) => items(html).map((item) => attribute(item, 'data-key'))
    expect(keys(render(YAMAN))).toEqual(['S', 'R', 'G', 'M', 'P', 'D', 'N', 'S-upper'])
    expect(keys(render(YAMAN, 'm', INTONATION.OUT_OF_RAGA))).toEqual(['S', 'R', 'G', 'm', 'M', 'P', 'D', 'N', 'S-upper'])
  })
})
