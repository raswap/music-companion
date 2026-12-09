import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Slider } from './slider'

type SliderProps = Parameters<typeof Slider>[0]

const render = (props: SliderProps) => renderToStaticMarkup(createElement(Slider, { onValueChange: () => {}, ...props }))

/** The opening tag of the slider's range input, which is what the keyboard and a screen reader meet. */
const input = (html: string) => html.match(/<input[^>]*type="range"[^>]*>/)?.[0] ?? ''

/**
 * The text of the slider's label. The primitive ties it to the input once it is in a page, which a browser test
 * checks; here it must be the primitive's label part, with an id to be tied by.
 */
const labelOf = (html: string) => html.match(/<div[^>]*id="[^"]+"[^>]*data-slot="slider-label"[^>]*>([^<]*)</)?.[1] ?? null

describe('Slider (tanpura spec, AC12, AC13 and AC18)', () => {
  it('AC12: is one range input, named by the label shown above it, that carries the value and its limits', () => {
    const html = render({ label: 'Volume', value: 0.7, min: 0, max: 1, step: 0.01 })
    expect(html.match(/<input/g)).toHaveLength(1)
    expect(labelOf(html)).toBe('Volume')
    expect(input(html)).toContain('min="0"')
    expect(input(html)).toContain('max="1"')
    expect(input(html)).toContain('aria-valuenow="0.7"')
  })

  it('AC12: speaks the value in the format it is given, such as a percentage', () => {
    const html = render({ label: 'Volume', value: 0.7, min: 0, max: 1, step: 0.01, format: { style: 'percent' }, locale: 'en' })
    expect(input(html)).toContain('aria-valuetext="70%"')
    expect(html).not.toContain('data-slot="slider-value"')
  })

  it('AC13: shows and speaks the words it is given when a number format cannot say the value', () => {
    const html = render({ label: 'Brightness', value: -6, min: -18, max: 6, valueText: '-6 dB' })
    expect(input(html)).toContain('aria-valuetext="-6 dB"')
    expect(input(html)).toContain('min="-18"')
    expect(html).toMatch(/data-slot="slider-value"[^>]*>-6 dB</)
  })

  it('AC18: the part that is pressed is as tall as the touch-target minimum', () => {
    const html = render({ label: 'Volume', value: 0.7, min: 0, max: 1 })
    expect(html).toMatch(/data-slot="slider-control"[^>]*class="[^"]*\bh-control-sm\b/)
  })
})
