import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { ROOT, filesReported, lintFixture } from './fixture.mjs'

const PLUGIN = 'component-logic'
const RULES = ['no-react-hook', 'components-only', 'no-computation'].map((rule) => `${PLUGIN}/${rule}`)

/** The findings in a `.tsx` file made of these lines, as `rule:line`. */
const reported = (lines, filePath = 'components/Sample.tsx') => lintFixture(PLUGIN, filePath, lines.join('\n'))

/** A component whose body is the given statements; the first of them is line 2 of the file. */
const component = (...body) => ['export function Sample({ items, value }: { items: number[]; value: number }) {', ...body, '}']

const config = JSON.parse(fs.readFileSync(path.join(ROOT, '.oxlintrc.json'), 'utf8'))
/** The components written before the rules, where they are switched off. */
const legacy = config.overrides.find((override) => override.rules[RULES[0]] === 'off')?.files ?? []

describe('component logic lint', () => {
  it("AC1: reports each of React's own hooks where it is imported", () => {
    expect(reported(["import { useEffect, useState } from 'react'", ...component('  return <p>{value}</p>')])).toEqual(['no-react-hook:1', 'no-react-hook:1'])
    expect(reported(["import { useMemo, type ReactNode } from 'react'", ...component('  return <p>{value}</p>')])).toEqual(['no-react-hook:1'])
    expect(reported(["import { useContext, useRef, useSyncExternalStore } from 'react'", ...component('  return <p>{value}</p>')])).toHaveLength(3)
  })

  it('AC2: accepts useId and hooks of our own', () => {
    const lines = ["import { useId } from 'react'", "import { usePitch } from '@/hooks/usePitch'", "import { useState } from './hooks/useState'", ...component('  return <p>{value}</p>')]
    expect(reported(lines)).toEqual([])
  })

  it('AC3: reports a function that is not a component', () => {
    const lines = ['function label(value: number) {', '  return String(value)', '}', 'const double = (value: number) => value', ...component('  return <p>{label(double(value))}</p>')]
    expect(reported(lines)).toEqual(['components-only:1', 'components-only:4'])
  })

  it('AC4: accepts components and constants that are not functions', () => {
    const lines = ["const LOOK = { on: 'bg-primary', off: 'bg-muted' }", 'const Row = ({ text }: { text: string }) => <li>{text}</li>', 'function Inner() {', '  return <Row text={LOOK.on} />', '}', ...component('  return <Inner />')]
    expect(reported(lines)).toEqual([])
  })

  it('AC5: reports arithmetic and Math', () => {
    expect(reported(component('  const percent = (value / 60) * 100', '  return <p>{percent}</p>'))).toEqual(['no-computation:2', 'no-computation:2'])
    expect(reported(component('  return <p>{Math.round(value)}</p>'))).toEqual(['no-computation:2'])
    expect(reported(component('  return <p>{value + 1}</p>'))).toEqual(['no-computation:2'])
    expect(reported(component('  return <p>{value % 2}</p>'))).toEqual(['no-computation:2'])
  })

  it('AC6: reports searching, sorting, filtering and folding', () => {
    expect(reported(component('  const first = items.find((item) => item === value)', '  return <p>{first}</p>'))).toEqual(['no-computation:2'])
    expect(reported(component('  return <p>{items.filter(Boolean).toSorted().map((item) => <i key={item}>{item}</i>)}</p>'))).toEqual(['no-computation:2', 'no-computation:2'])
    expect(reported(component('  return <p>{items.includes(value) && value}</p>'))).toEqual(['no-computation:2'])
    expect(reported(component('  return <p>{items.reduce((sum) => sum, 0)}</p>'))).toEqual(['no-computation:2'])
  })

  it('AC7: reports formatting a value', () => {
    expect(reported(component('  return <p>{value.toFixed(1)}</p>'))).toEqual(['no-computation:2'])
    expect(reported(component("  return <p>{String(value).padStart(2, '0').toUpperCase()}</p>"))).toEqual(['no-computation:2', 'no-computation:2'])
    expect(reported(component("  return <p>{items.join(', ')}</p>"))).toEqual(['no-computation:2'])
  })

  it('AC8: accepts what a component is for', () => {
    const lines = component(
      '  const shown = value > 0 && value === items.length',
      '  return (',
      '    <ul data-offset={-1} className={`gap-2 ${shown ? "flex" : "hidden"}`}>',
      '      {items.map((item) => (shown || item !== value ? <li key={item}>{item ?? value}</li> : null))}',
      '    </ul>',
      '  )',
    )
    expect(reported(lines)).toEqual([])
  })

  it('AC9: does not check test files or .ts files', () => {
    const lines = ["import { useState } from 'react'", 'const double = (value: number) => value * 2', ...component('  return <p>{double(value)}</p>')]
    expect(reported(lines, 'components/Sample.test.tsx')).toEqual([])
    expect(reported(['export const double = (value: number) => value * 2'], 'helpers/double.ts')).toEqual([])
  })

  it('AC9: the rules are on for the repository, and the legacy list names files that exist', () => {
    expect(RULES.map((rule) => config.rules[rule])).toEqual(['error', 'error', 'error'])
    expect(legacy.length).toBeGreaterThan(0)
    expect(legacy.filter((file) => !fs.existsSync(path.join(ROOT, file)))).toEqual([])
  })

  it('AC10: every file on the legacy list still breaks one of the rules', () => {
    const breaking = filesReported('scripts/lint/component-logic.mjs', RULES, legacy)
    expect(legacy.filter((file) => !breaking.includes(file))).toEqual([])
  })
})
