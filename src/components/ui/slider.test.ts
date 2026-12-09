import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Slider } from './slider'

type SliderProps = Parameters<typeof Slider>[0]

const render = (props: SliderProps) => renderToStaticMarkup(createElement(Slider, { onValueChange: () => {}, ...props }))

/** The opening tag of the slider's range input, which is what the keyboard and a screen reader meet. */
const input = (html: string) => html.match(/<input[^>]*type="range"[^>]*>/)?.[0] ?? ''

describe('Slider (tanpura spec, AC12, AC13 and AC18)', () => {
  it('AC12: is one named range input that carries the value and its limits', () => {
    const html = render({ 'aria-label': 'Volume', value: 0.7, min: 0, max: 1, step: 0.01 })
    expect(html.match(/<input/g)).toHaveLength(1)
    expect(input(html)).toContain('aria-label="Volume"')
    expect(input(html)).toContain('min="0"')
    expect(input(html)).toContain('max="1"')
    expect(input(html)).toContain('aria-valuenow="0.7"')
  })

  it('AC12: speaks the value in the format it is given, such as a percentage', () => {
    const html = render({ 'aria-label': 'Volume', value: 0.7, min: 0, max: 1, step: 0.01, format: { style: 'percent' }, locale: 'en' })
    expect(input(html)).toContain('aria-valuetext="70%"')
  })

  it('AC13: speaks the words it is given when a number format cannot say it', () => {
    const html = render({ 'aria-label': 'Brightness', value: -6, min: -18, max: 6, 'aria-valuetext': '-6 dB' })
    expect(input(html)).toContain('aria-valuetext="-6 dB"')
    expect(input(html)).toContain('min="-18"')
  })

  it('AC18: the part that is pressed is as tall as the touch-target minimum', () => {
    const html = render({ 'aria-label': 'Volume', value: 0.7, min: 0, max: 1 })
    expect(html).toMatch(/data-slot="slider-control"[^>]*class="[^"]*\bh-control-sm\b/)
  })
})
