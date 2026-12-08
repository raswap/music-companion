import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Tabs, TabsList, TabsPanel, TabsTab } from './tabs'

const render = (value: string) =>
  renderToStaticMarkup(
    createElement(
      Tabs,
      { value, onValueChange: () => {} },
      createElement(TabsList, { 'aria-label': 'Raga' }, createElement(TabsTab, { value: 'yaman' }, 'Yaman'), createElement(TabsTab, { value: 'todi' }, 'Todi')),
      createElement(TabsPanel, { value: 'yaman' }, 'Evening'),
      createElement(TabsPanel, { value: 'todi' }, 'Late morning'),
    ),
  )

/** The opening tags of the elements with the given role. */
const withRole = (html: string, role: string) => html.match(new RegExp(`<[^>]*role="${role}"[^>]*>`, 'g')) ?? []

describe('Tabs (raga card spec, AC1 and AC3)', () => {
  it('AC1: is a named tab list with one tab per item', () => {
    const html = render('yaman')
    expect(withRole(html, 'tablist')).toHaveLength(1)
    expect(withRole(html, 'tablist')[0]).toContain('aria-label="Raga"')
    expect(withRole(html, 'tab')).toHaveLength(2)
    expect(html).toContain('>Yaman</button>')
    expect(html).toContain('>Todi</button>')
  })

  it('AC1: marks the tab of the current value as selected, and only that one', () => {
    const selected = (html: string) => withRole(html, 'tab').map((tab) => tab.includes('aria-selected="true"'))
    expect(selected(render('yaman'))).toEqual([true, false])
    expect(selected(render('todi'))).toEqual([false, true])
  })

  it('AC1: shows the panel of the current value only', () => {
    expect(render('yaman')).toContain('Evening')
    expect(render('yaman')).not.toContain('Late morning')
    expect(render('todi')).toContain('Late morning')
  })

  it('AC3: tabs are buttons, so they take keyboard focus', () => {
    expect(withRole(render('yaman'), 'tab').every((tab) => tab.startsWith('<button'))).toBe(true)
  })
})
