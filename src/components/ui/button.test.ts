import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Button } from './button'

type ButtonProps = Parameters<typeof Button>[0]
const classes = (props: ButtonProps = {}) =>
  renderToStaticMarkup(createElement(Button, props, 'Go')).match(/class="([^"]*)"/)?.[1].split(' ') ?? []

describe('Button (Sa spec, AC12)', () => {
  it('is the main action unless told otherwise: the tallest control, filled, with the hard shadow', () => {
    expect(classes()).toEqual(expect.arrayContaining(['h-control-lg', 'bg-foreground', 'shadow-md']))
  })

  it('AC12: a secondary action is outlined, casts no shadow and is still as tall as the touch-target minimum', () => {
    const secondary = classes({ variant: 'secondary' })
    expect(secondary).toEqual(expect.arrayContaining(['h-control-sm', 'border-thick', 'bg-transparent']))
    expect(secondary).not.toContain('shadow-md')
    expect(secondary).not.toContain('h-control-lg')
  })

  it('both kinds show the focus ring and dim when disabled', () => {
    const shared = ['focus-visible:outline-2', 'data-disabled:opacity-50']
    expect(classes()).toEqual(expect.arrayContaining(shared))
    expect(classes({ variant: 'secondary' })).toEqual(expect.arrayContaining(shared))
  })
})
