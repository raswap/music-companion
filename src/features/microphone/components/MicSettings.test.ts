import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { LANGUAGE, type Language } from '@/constants'
import { setLanguage } from '@/services/i18n'
import type { MicrophoneSettings } from '../helpers/settings-view'
import { MicSettings } from './MicSettings'

// Choosing a language marks the page, and there is no page in a unit test.
vi.stubGlobal('document', { documentElement: { lang: '' } })

const MIC: MicrophoneSettings = {
  devices: [
    { deviceId: 'built-in', label: 'MacBook Pro Microphone' },
    { deviceId: 'usb', label: 'USB Audio' },
  ],
  deviceId: 'usb',
  activeDevice: null,
  listening: false,
  echoCancellation: true,
  activeEchoCancellation: null,
  setDeviceId: async () => {},
  setEchoCancellation: async () => {},
}

function render(changes: Partial<MicrophoneSettings> = {}, tanpuraPlaying = false, language: Language = LANGUAGE.ENGLISH) {
  setLanguage(language)
  return renderToStaticMarkup(createElement(MicSettings, { mic: { ...MIC, ...changes }, tanpuraPlaying }))
}
/** The opening tag of the first element that has this attribute, and the text straight after it. */
const element = (html: string, attribute: string) => html.match(new RegExp(`(<[^>]*${attribute}[^>]*>)([^<]*)`)) ?? ['', '', '']
const tag = (html: string, attribute: string) => element(html, attribute)[1]
const text = (html: string, attribute: string) => element(html, attribute)[2]
const classes = (opening: string) => opening.match(/class="([^"]*)"/)?.[1].split(' ') ?? []
const attribute = (opening: string, name: string) => opening.match(new RegExp(`${name}="([^"]*)"`))?.[1] ?? ''
/** Each option's value, text and whether it is chosen, in order. Time: O(n) in the options. Space: O(n). */
const options = (html: string) =>
  [...html.matchAll(/<option([^>]*)>([^<]*)<\/option>/g)].map(([, opening, name]) => ({
    value: attribute(opening, 'value'),
    name,
    chosen: opening.includes('selected'),
  }))

describe('MicSettings', () => {
  it('AC7: the settings are under "Microphone settings", closed until the singer opens it', () => {
    const html = render()
    expect(tag(html, 'data-slot="collapsible"')).toMatch(/^<details/)
    expect(tag(html, 'data-slot="collapsible"')).not.toContain(' open')
    expect(text(html, 'data-slot="collapsible-trigger"')).toBe('Microphone settings')
  })

  it('AC8: the input device is a choice of one, "Browser default" first, then the devices by their own names', () => {
    const html = render()
    expect(text(html, 'data-slot="select-label"')).toBe('Input device')
    expect(options(html)).toEqual([
      { value: '', name: 'Browser default', chosen: false },
      { value: 'built-in', name: 'MacBook Pro Microphone', chosen: false },
      { value: 'usb', name: 'USB Audio', chosen: true },
    ])
  })

  it('AC8: while listening on the default, the first choice names the device in use', () => {
    const html = render({ deviceId: '', listening: true, activeDevice: 'MacBook Pro Microphone' })
    expect(options(html)[0]).toEqual({ value: '', name: 'Browser default (MacBook Pro Microphone)', chosen: true })
  })

  it('AC10: a saved device the browser no longer offers shows as "Browser default"', () => {
    expect(options(render({ deviceId: 'unplugged' }))[0].chosen).toBe(true)
  })

  it('AC9: until the browser gives names, a line under the choice says so, in a slot that is there when empty', () => {
    const missing = render({ devices: [] })
    expect(text(missing, 'data-part="names"')).toBe('Device names appear after you allow the microphone once.')
    expect(text(render(), 'data-part="names"')).toBe('')
    expect(classes(tag(render(), 'data-part="names"'))).toEqual(expect.arrayContaining(['h-11', 'line-clamp-2']))
    expect(attribute(missing.match(/<select[^>]*>/)?.[0] ?? '', 'aria-describedby')).toBe(attribute(tag(missing, 'data-part="names"'), 'id'))
  })

  it('AC11: echo cancellation is a switch named for what it is, set as the singer left it', () => {
    const html = render()
    expect(tag(html, 'role="switch"')).toContain('type="checkbox"')
    expect(tag(html, 'role="switch"')).toContain('checked=""')
    expect(tag(render({ echoCancellation: false }), 'role="switch"')).not.toContain('checked')
    expect(text(html, 'data-slot="switch-label"')).toBe('Browser echo cancellation')
  })

  it('AC12: one line under the switch says what the setting means now, in a slot of fixed height', () => {
    const line = (html: string) => text(html, 'data-part="echo"')
    expect(line(render())).toBe('On. The browser tries to remove speaker sound from the microphone. It may not remove the tanpura; headphones are the sure way.')
    expect(line(render({ listening: true, activeEchoCancellation: false }))).toBe(
      'This device could not turn echo cancellation on. Use headphones so the tanpura does not reach the microphone.',
    )
    expect(line(render({ echoCancellation: false }))).toBe('Off. Headphones give the best accuracy.')
    expect(line(render({ echoCancellation: false }, true))).toBe('Off. Use headphones, or the tanpura from your speakers may be heard as your voice.')
    expect(classes(tag(render(), 'data-part="echo"'))).toEqual(expect.arrayContaining(['h-17', 'line-clamp-3']))
  })

  it('AC12: the line is a polite status, as it changes by itself when the device refuses', () => {
    expect(tag(render(), 'data-part="echo"')).toContain('role="status"')
  })

  it('AC15: device names are shown as the browser gives them, and page translation leaves them alone', () => {
    expect(render()).toMatch(/<option[^>]*translate="no"[^>]*>USB Audio</)
    expect(render()).not.toMatch(/<option[^>]*translate="no"[^>]*>Browser default</)
  })

  it('AC12, AC16: the switch is described by its line', () => {
    const html = render()
    expect(attribute(tag(html, 'role="switch"'), 'aria-describedby')).toBe(attribute(tag(html, 'data-part="echo"'), 'id'))
  })

  it('AC15: is in Hindi once Hindi is chosen; device names are shown as the browser gives them', () => {
    const html = render({ deviceId: '', listening: true, activeDevice: 'MacBook Pro Microphone' }, false, LANGUAGE.HINDI)
    expect(text(html, 'data-slot="collapsible-trigger"')).toBe('माइक्रोफ़ोन सेटिंग')
    expect(text(html, 'data-slot="select-label"')).toBe('इनपुट डिवाइस')
    expect(options(html).map((option) => option.name)).toEqual(['ब्राउज़र का डिफ़ॉल्ट (MacBook Pro Microphone)', 'MacBook Pro Microphone', 'USB Audio'])
    expect(text(html, 'data-slot="switch-label"')).toBe('ब्राउज़र इको कैंसलेशन')
    expect(text(html, 'data-part="echo"')).toBe('चालू। ब्राउज़र स्पीकर की आवाज़ को माइक्रोफ़ोन से हटाने की कोशिश करता है। हो सकता है तानपूरा न हटे; हेडफ़ोन ही पक्का उपाय है।')
  })
})
