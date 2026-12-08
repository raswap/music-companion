import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { LANGUAGE, type Language } from '@/constants'
import { setLanguage } from '@/services/i18n'
import { LanguageSwitch } from './LanguageSwitch'

function render(language: Language): string {
  setLanguage(language)
  return renderToStaticMarkup(createElement(LanguageSwitch))
}

/** The opening tag of the option that shows `name`. */
const option = (html: string, name: string) => html.match(new RegExp(`<[^>]*role="radio"[^>]*>${name}<`))?.[0] ?? ''

beforeEach(() => vi.stubGlobal('document', { documentElement: { lang: '' } }))

describe('LanguageSwitch', () => {
  it.each(Object.values(LANGUAGE))('AC3: names each language in its own script when the interface is in %s', (language) => {
    const html = render(language)
    expect(option(html, 'English')).not.toBe('')
    expect(option(html, 'हिन्दी')).not.toBe('')
  })

  it('AC3: the language in use is the chosen option', () => {
    expect(option(render(LANGUAGE.ENGLISH), 'English')).toContain('aria-checked="true"')
    expect(option(render(LANGUAGE.ENGLISH), 'हिन्दी')).toContain('aria-checked="false"')
    expect(option(render(LANGUAGE.HINDI), 'हिन्दी')).toContain('aria-checked="true"')
    expect(option(render(LANGUAGE.HINDI), 'English')).toContain('aria-checked="false"')
  })

  it('AC6: the group is named for assistive technology in the language in use', () => {
    expect(render(LANGUAGE.ENGLISH)).toMatch(/role="radiogroup"[^>]*aria-label="Language"|aria-label="Language"[^>]*role="radiogroup"/)
    expect(render(LANGUAGE.HINDI)).toMatch(/role="radiogroup"[^>]*aria-label="भाषा"|aria-label="भाषा"[^>]*role="radiogroup"/)
  })

  it('AC11: each name is marked with the language it is written in', () => {
    const html = render(LANGUAGE.ENGLISH)
    expect(option(html, 'हिन्दी')).toContain('lang="hi"')
    expect(option(html, 'English')).toContain('lang="en"')
  })
})
