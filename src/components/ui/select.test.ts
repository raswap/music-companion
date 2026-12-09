import { createElement, type ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { Select, SelectOption } from './select'

const options = [createElement(SelectOption, { key: 'a', value: 'a' }, 'Acoustic'), createElement(SelectOption, { key: 'auto', value: 'auto' }, 'Auto')]

const render = (value: string) =>
  renderToStaticMarkup(createElement(Select, { 'aria-label': 'Recording', value, onValueChange: () => {} }, options))

describe('Select (tanpura spec, AC13 and AC18)', () => {
  it('AC13: is one named select with an option per choice', () => {
    const html = render('a')
    expect(html.match(/<select/g)).toHaveLength(1)
    expect(html).toMatch(/<select[^>]*aria-label="Recording"/)
    expect(html.match(/<option/g)).toHaveLength(2)
    expect(html).toContain('>Acoustic</option>')
  })

  it('AC13: the option of the current value is the chosen one, and only that one', () => {
    const chosen = (html: string) => (html.match(/<option[^>]*>/g) ?? []).map((option) => option.includes('selected'))
    expect(chosen(render('a'))).toEqual([true, false])
    expect(chosen(render('auto'))).toEqual([false, true])
  })

  it('AC13: hands the value of the option the singer picks to onValueChange', () => {
    const onValueChange = vi.fn()
    const wrapper = Select({ 'aria-label': 'Recording', value: 'a', onValueChange, children: options }) as ReactElement<{ children: ReactElement<{ onChange: (event: unknown) => void }>[] }>
    const select = wrapper.props.children[0]
    select.props.onChange({ target: { value: 'auto' } })
    expect(onValueChange).toHaveBeenCalledWith('auto')
  })

  it('AC18: is as tall as the touch-target minimum', () => {
    expect(render('a')).toMatch(/<select[^>]*class="[^"]*\bh-control-sm\b/)
  })
})
