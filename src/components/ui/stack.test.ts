import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Stack } from './stack'

describe('Stack (practice layout spec, AC9)', () => {
  it('AC9: is a box by default', () => {
    expect(renderToStaticMarkup(createElement(Stack, null, 'x'))).toMatch(/^<div data-slot="stack" class="flex flex-col">x<\/div>$/)
  })

  it('AC9: is the landmark element it is asked to be, laid out the same way', () => {
    const html = (as: 'main' | 'header' | 'footer' | 'section') => renderToStaticMarkup(createElement(Stack, { as, className: 'gap-4' }, 'x'))
    expect(html('main')).toBe('<main data-slot="stack" class="flex flex-col gap-4">x</main>')
    expect(html('header')).toMatch(/^<header[^>]*>x<\/header>$/)
    expect(html('footer')).toMatch(/^<footer[^>]*>x<\/footer>$/)
    expect(html('section')).toMatch(/^<section[^>]*>x<\/section>$/)
  })
})
