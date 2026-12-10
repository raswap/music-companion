import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './collapsible'

const html = renderToStaticMarkup(
  createElement(Collapsible, null, createElement(CollapsibleTrigger, null, 'Sound'), createElement(CollapsibleContent, null, 'Brightness')),
)

describe('Collapsible (tanpura spec, AC13 and AC18)', () => {
  it('AC13: is closed until the singer opens it', () => {
    expect(html).toMatch(/^<details[^>]*>/)
    expect(html.match(/^<details[^>]*>/)?.[0]).not.toContain('open')
  })

  it('AC13: what it holds is inside it, after the line that opens it', () => {
    expect(html).toMatch(/<summary[^>]*>Sound.*<\/summary><div[^>]*>Brightness<\/div><\/details>$/)
  })

  it('AC13: the line that opens it answers the pointer, as a button does', () => {
    expect(html).toMatch(/<summary[^>]*class="[^"]*\bhover:underline\b/)
  })

  it('AC18: the line that opens it is a summary, which the keyboard reaches, as tall as the touch-target minimum', () => {
    expect(html).toMatch(/<summary[^>]*class="[^"]*\bh-control-sm\b/)
  })
})
