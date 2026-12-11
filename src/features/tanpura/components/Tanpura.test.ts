import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { LANGUAGE, type Language } from '@/constants'
import { setLanguage } from '@/services/i18n'
import { TANPURA_STATE, type TanpuraState } from '../constants/tanpura'
import { DEFAULT_TANPURA, TANPURA_SAMPLES } from '../data/samples'
import type { ActiveSample, TanpuraSettings } from '../types'
import { Tanpura } from './Tanpura'

// Choosing a language marks the page, and there is no page in a unit test.
vi.stubGlobal('document', { documentElement: { lang: '' } })

interface Scene {
  state?: TanpuraState
  activeSample?: ActiveSample | null
  error?: string | null
  settings?: Partial<TanpuraSettings>
  language?: Language
}

function render({ state = TANPURA_STATE.STOPPED, activeSample = null, error = null, settings = {}, language = LANGUAGE.ENGLISH }: Scene = {}) {
  setLanguage(language)
  const drone = { state, activeSample, error, samples: TANPURA_SAMPLES, start: () => {}, stop: () => {} }
  return renderToStaticMarkup(createElement(Tanpura, { settings: { ...DEFAULT_TANPURA, ...settings }, onChange: () => {}, drone }))
}

/** The opening tag of the first element that has this attribute, and the text straight after it. */
const element = (html: string, attribute: string) => html.match(new RegExp(`(<[^>]*${attribute}[^>]*>)([^<]*)`)) ?? ['', '', '']
const tag = (html: string, attribute: string) => element(html, attribute)[1]
const text = (html: string, attribute: string) => element(html, attribute)[2]
const acoustic: ActiveSample = { label: 'Acoustic', name: 'acousticCSharp', shiftSemitones: 0 }

describe('Tanpura', () => {
  it('AC1: is a region named "Tanpura" whose button is named for what it will do', () => {
    expect(render()).toMatch(/^<div[^>]*role="region"/)
    expect(render()).toContain('>Tanpura</h2>')
    expect(text(render(), 'data-slot="button"')).toBe('Play tanpura')
    expect(text(render({ state: TANPURA_STATE.RECORDING, activeSample: acoustic }), 'data-slot="button"')).toBe('Stop tanpura')
  })

  it('AC2: while loading the button reads "Loading…" and is disabled, but keeps the keyboard\'s focus', () => {
    const html = render({ state: TANPURA_STATE.LOADING })
    expect(text(html, 'data-slot="button"')).toBe('Loading…')
    expect(tag(html, 'data-slot="button"')).toContain('aria-disabled="true"')
    expect(tag(html, 'data-slot="button"')).not.toMatch(/\sdisabled=""/)
    expect(tag(render(), 'data-slot="button"')).not.toContain('aria-disabled="true"')
  })

  it('AC14: names the recording that plays and how far it is shifted', () => {
    const line = (shiftSemitones: number) => text(render({ state: TANPURA_STATE.RECORDING, activeSample: { ...acoustic, shiftSemitones } }), 'role="status"')
    expect(line(0)).toBe('Acoustic tanpura (recorded in C#), as recorded')
    expect(line(-4)).toBe('Acoustic tanpura (recorded in C#), down 4 semitones')
    expect(line(1)).toBe('Acoustic tanpura (recorded in C#), up 1 semitone')
    expect(line(2.5)).toBe('Acoustic tanpura (recorded in C#), up 2.5 semitones')
  })

  it('AC14: a development recording goes by the name in its file', () => {
    const html = render({ state: TANPURA_STATE.RECORDING, activeSample: { label: 'Set A', shiftSemitones: 0 } })
    expect(text(html, 'role="status"')).toBe('Set A, as recorded')
  })

  it('AC3: says when the synthesized drone plays in the recording\'s place', () => {
    expect(text(render({ state: TANPURA_STATE.SYNTHESIZED }), 'role="status"')).toBe('Synthesized drone: the recording could not be loaded.')
  })

  it('AC4: a drone that cannot start raises an alert that says what to do, with the browser\'s words when it gave any', () => {
    const sentence = "The tanpura could not start. Check your device's sound and try again."
    const said = (html: string) => text(html, 'role="alert"').replace(/&#x27;/g, "'")
    expect(said(render({ state: TANPURA_STATE.FAILED, error: 'NotAllowedError' }))).toBe(`${sentence} (NotAllowedError)`)
    expect(said(render({ state: TANPURA_STATE.FAILED }))).toBe(sentence)
    expect(said(render())).toBe('')
  })

  it('AC16: the status line and the alert are both there in every state, in one slot', () => {
    const states = Object.values(TANPURA_STATE).map((state) => render({ state }))
    expect(states.every((html) => html.includes('role="status"') && html.includes('role="alert"') && html.includes('data-part="notice"'))).toBe(true)
  })

  it('AC6, AC8: carries the string board, at rest until the drone plays', () => {
    expect(render({ settings: { firstString: 'N' } })).toMatch(/data-part="label"[^>]*>Ni</)
    expect(tag(render(), 'data-part="board"')).toContain('data-playing="false"')
    expect(tag(render({ state: TANPURA_STATE.SYNTHESIZED }), 'data-part="board"')).toContain('data-playing="true"')
  })

  it('AC11: the first string is a choice of exactly one of Pa, Ma and Ni, named by the words shown above it', () => {
    const html = render({ settings: { firstString: 'm' } })
    const name = tag(html, 'role="radiogroup"').match(/aria-labelledby="([^"]*)"/)?.[1]
    expect(text(html, `id="${name}"`)).toBe('First string')
    // Each radio's opening tag and the text straight after it.
    const radios = [...html.matchAll(/(<[^>]*role="radio"[^>]*>)([^<]*)/g)]
    expect(radios.map(([, , label]) => label)).toEqual(['Pa', 'Ma', 'Ni'])
    expect(radios.map(([, opening]) => opening.includes('aria-checked="true"'))).toEqual([false, true, false])
  })

  it('AC12: the volume is a slider spoken as a percentage', () => {
    const html = render({ settings: { volume: 0.7 } })
    expect(text(html, 'data-slot="slider-label"')).toBe('Volume')
    expect(tag(html, 'type="range"')).toContain('aria-valuetext="70%"')
  })

  it('AC13: the recording and the brightness are under "Sound", closed until it is opened', () => {
    const html = render({ settings: { brightness: -6 } })
    expect(html.match(/<details[^>]*>/)?.[0]).not.toContain('open')
    const sound = html.slice(html.indexOf('<details'))
    expect(sound).toMatch(/<summary[^>]*>Sound/)
    expect(text(sound, 'data-slot="select-label"')).toBe('Recording')
    expect((sound.match(/<option[^>]*>[^<]*/g) ?? []).at(-1)).toContain('>Auto: nearest recording to my Sa')
    expect(text(sound, 'data-slot="slider-label"')).toBe('Brightness')
    expect(tag(sound, 'type="range"')).toContain('aria-valuetext="-6 dB"')
    expect(tag(sound, 'type="range"')).toContain('min="-18"')
    expect(text(sound, 'data-slot="slider-value"')).toBe('-6 dB')
  })

  it('AC17: is in Hindi once Hindi is chosen', () => {
    const html = render({ state: TANPURA_STATE.RECORDING, activeSample: { ...acoustic, shiftSemitones: -4 }, language: LANGUAGE.HINDI })
    expect(html).toContain('>तानपूरा</h2>')
    expect(text(html, 'data-slot="button"')).toBe('तानपूरा रोकें')
    expect(text(html, 'role="status"')).toBe('तानपूरा (C# में रिकॉर्ड), 4 सेमीटोन नीचे')
    expect(html).toContain('>पहला तार</p>')
    expect(html).toMatch(/data-part="label"[^>]*>प</)
    const radios = [...html.matchAll(/(<[^>]*role="radio"[^>]*>)([^<]*)/g)]
    expect(radios.map(([, , label]) => label)).toEqual(['प', 'म', 'नि'])
  })
})
