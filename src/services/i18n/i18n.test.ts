import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LANGUAGE } from '@/constants'
import { currentLanguage, onLanguageChange, setLanguage, startLanguage } from './i18n'

const KEY = 'music-companion.language'
let store: Map<string, string>
let root: { lang: string }

function browser(preferred: string[]): void {
  vi.stubGlobal('navigator', { languages: preferred })
}

beforeEach(() => {
  store = new Map()
  root = { lang: 'en' }
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
  })
  vi.stubGlobal('document', { documentElement: root })
})
afterEach(() => vi.unstubAllGlobals())

describe('the language of the page', () => {
  it('AC2, AC5: a first visit from a Hindi browser marks the page as Hindi', () => {
    browser(['hi-IN', 'en'])
    expect(startLanguage()).toBe(LANGUAGE.HINDI)
    expect(root.lang).toBe('hi')
  })

  it('AC2, AC5: a first visit from any other browser marks the page as English', () => {
    browser(['de-DE'])
    root.lang = 'xx'
    expect(startLanguage()).toBe(LANGUAGE.ENGLISH)
    expect(root.lang).toBe('en')
  })

  it('AC2: a first visit saves nothing, so the browser still decides next time', () => {
    browser(['hi-IN'])
    startLanguage()
    expect(store.size).toBe(0)
  })

  it('AC4, AC5: a chosen language is saved and used on the next visit', () => {
    browser(['hi-IN'])
    setLanguage(LANGUAGE.ENGLISH)
    expect(root.lang).toBe('en')
    expect(store.get(KEY)).toBe(LANGUAGE.ENGLISH)
    expect(startLanguage()).toBe(LANGUAGE.ENGLISH)
    expect(root.lang).toBe('en')
  })

  it('AC3: the current language follows the choice', () => {
    browser(['hi-IN'])
    startLanguage()
    expect(currentLanguage()).toBe(LANGUAGE.HINDI)
    setLanguage(LANGUAGE.ENGLISH)
    expect(currentLanguage()).toBe(LANGUAGE.ENGLISH)
  })

  it('AC3: a listener hears every change until it stops listening', () => {
    const heard: string[] = []
    setLanguage(LANGUAGE.ENGLISH)
    const stop = onLanguageChange(() => heard.push(currentLanguage()))
    setLanguage(LANGUAGE.HINDI)
    setLanguage(LANGUAGE.ENGLISH)
    stop()
    setLanguage(LANGUAGE.HINDI)
    expect(heard).toEqual([LANGUAGE.HINDI, LANGUAGE.ENGLISH])
  })
})
