import { createElement, type ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { Switch } from './switch'

const render = (checked: boolean) => renderToStaticMarkup(createElement(Switch, { label: 'Browser echo cancellation', checked, onCheckedChange: () => {} }))
/** The opening tag of the switch's input, which is what the keyboard and a screen reader meet. */
const input = (html: string) => html.match(/<input[^>]*>/)?.[0] ?? ''

describe('Switch (microphone spec, AC11 and AC16)', () => {
  it('AC11: is one checkbox with the switch role, inside the label that names it', () => {
    const html = render(false)
    expect(html).toMatch(/^<label[^>]*>.*<\/label>$/)
    expect(html).toContain('>Browser echo cancellation</span>')
    expect(html.match(/<input/g)).toHaveLength(1)
    expect(input(html)).toContain('type="checkbox"')
    expect(input(html)).toContain('role="switch"')
  })

  it('AC11: is on or off as it is told', () => {
    expect(input(render(true))).toContain('checked=""')
    expect(input(render(false))).not.toContain('checked')
  })

  it('AC11: hands the new setting to onCheckedChange as on or off', () => {
    const onCheckedChange = vi.fn()
    const label = Switch({ label: 'Echo', checked: false, onCheckedChange }) as ReactElement<{ children: ReactElement<{ onChange?: (event: unknown) => void }>[] }>
    const box = label.props.children.find((child) => child.props.onChange)
    box?.props.onChange?.({ target: { checked: true } })
    expect(onCheckedChange).toHaveBeenCalledWith(true)
  })

  it('AC16: the whole label is the target, as tall as the touch-target minimum', () => {
    expect(render(false)).toMatch(/^<label[^>]*class="[^"]*\bmin-h-control-sm\b/)
  })

  it('AC16: the track shows the focus ring when the keyboard is on the switch', () => {
    expect(render(false)).toMatch(/data-slot="switch-track"[^>]*class="[^"]*peer-focus-visible:outline-2/)
  })
})
