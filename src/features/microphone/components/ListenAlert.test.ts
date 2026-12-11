import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { LANGUAGE, MIC_PROBLEM, type Language, type MicProblem } from '@/constants'
import { setLanguage } from '@/services/i18n'
import { ListenAlert } from './ListenAlert'

// Choosing a language marks the page, and there is no page in a unit test.
vi.stubGlobal('document', { documentElement: { lang: '' } })

function render(kind: MicProblem | null, reason = '', language: Language = LANGUAGE.ENGLISH) {
  setLanguage(language)
  return renderToStaticMarkup(createElement(ListenAlert, { problem: kind && { kind, reason } }))
}
/** The alert's opening tag and its text, with the apostrophes React escapes put back. */
const alert = (html: string) => {
  const [, opening = '', text = ''] = html.match(/(<[^>]*role="alert"[^>]*>)([^<]*)/) ?? []
  return { opening, text: text.replaceAll('&#x27;', "'") }
}

describe('ListenAlert', () => {
  it('AC1: says what happened and what to do, one message for each cause', () => {
    const said = (kind: MicProblem) => alert(render(kind)).text
    expect(said(MIC_PROBLEM.BLOCKED)).toBe("Microphone access is blocked. Allow the microphone for this site in the browser's address bar, then try again.")
    expect(said(MIC_PROBLEM.NOT_FOUND)).toBe('No microphone was found. Check that one is connected and chosen as the input device.')
    expect(said(MIC_PROBLEM.IN_USE)).toBe('The microphone is in use by another app or could not be opened. Close other apps using it and try again.')
    expect(said(MIC_PROBLEM.NOT_SECURE)).toBe('The microphone only works on a secure page. Open the app over https.')
    expect(said(MIC_PROBLEM.CANNOT_CAPTURE)).toBe('This browser cannot capture the microphone. Try a recent Chrome, Safari or Firefox.')
  })

  it('AC1: for any other cause it gives the browser\'s own words in brackets', () => {
    expect(alert(render(MIC_PROBLEM.OTHER, 'Starting failed')).text).toBe('The microphone could not be opened. (Starting failed)')
  })

  it('AC1: each cause is told apart by a state attribute', () => {
    expect(alert(render(MIC_PROBLEM.IN_USE)).opening).toContain(`data-problem="${MIC_PROBLEM.IN_USE}"`)
  })

  it('AC2: the alert is there with nothing in it while there is no problem, in a slot of fixed height', () => {
    const { opening, text } = alert(render(null))
    expect(text).toBe('')
    expect(opening).not.toContain('data-problem')
    expect(opening.match(/class="([^"]*)"/)?.[1].split(' ')).toEqual(expect.arrayContaining(['h-16', 'line-clamp-3']))
  })

  it('AC15: is in Hindi once Hindi is chosen', () => {
    expect(alert(render(MIC_PROBLEM.NOT_FOUND, '', LANGUAGE.HINDI)).text).toBe('कोई माइक्रोफ़ोन नहीं मिला। देखें कि माइक्रोफ़ोन जुड़ा है और इनपुट डिवाइस में चुना गया है।')
    expect(alert(render(MIC_PROBLEM.OTHER, 'Starting failed', LANGUAGE.HINDI)).text).toBe('माइक्रोफ़ोन खुल नहीं सका। (Starting failed)')
  })
})
