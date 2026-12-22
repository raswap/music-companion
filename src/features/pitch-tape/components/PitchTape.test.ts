import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { LANGUAGE, type Language } from '@/constants'
import { YAMAN } from '@/domain'
import { setLanguage } from '@/services/i18n'
import { PitchTape } from './PitchTape'

// Choosing a language marks the page, and there is no page in a unit test.
vi.stubGlobal('document', { documentElement: { lang: '' } })

function render(language: Language): string {
  setLanguage(language)
  return renderToStaticMarkup(createElement(PitchTape, { history: [], raga: YAMAN }))
}

describe('PitchTape', () => {
  it('AC21: is one image, named in the language in use', () => {
    expect(render(LANGUAGE.ENGLISH)).toMatch(/^<canvas[^>]*role="img"[^>]*aria-label="Pitch over the last 10 seconds"/)
    expect(render(LANGUAGE.HINDI)).toMatch(/^<canvas[^>]*role="img"[^>]*aria-label="पिछले 10 सेकंड का सुर"/)
  })

  it('AC16: its labels are set in the figures face in English and in the text face in Hindi, which has the Devanagari', () => {
    const classes = (html: string) => html.match(/class="([^"]*)"/)?.[1].split(' ') ?? []
    expect(classes(render(LANGUAGE.ENGLISH))).toContain('font-mono')
    expect(classes(render(LANGUAGE.HINDI))).toContain('font-sans')
    expect(classes(render(LANGUAGE.HINDI))).not.toContain('font-mono')
  })

  it('AC21: is not a live region', () => {
    expect(render(LANGUAGE.ENGLISH)).not.toMatch(/aria-live|role="status"|role="alert"/)
  })
})
