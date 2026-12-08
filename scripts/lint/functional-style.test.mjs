import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const ROOT = path.resolve(import.meta.dirname, '../..')

/** Lints one source file, at a path such as `constants/state.ts`, and returns `rule:line` for each of our findings. */
function lint(filePath, source) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'functional-style-'))
  fs.mkdirSync(path.dirname(path.join(dir, filePath)), { recursive: true })
  fs.writeFileSync(path.join(dir, filePath), source)
  const args = ['-c', path.join(ROOT, '.oxlintrc.json'), '--format', 'json', dir]
  const run = () => execFileSync(path.join(ROOT, 'node_modules/.bin/oxlint'), args, { encoding: 'utf8' })
  // oxlint exits non-zero when it finds errors; its report is on stdout either way.
  const output = (() => {
    try {
      return run()
    } catch (error) {
      return error.stdout
    }
  })()
  fs.rmSync(dir, { recursive: true })
  return JSON.parse(output)
    .diagnostics.filter((diagnostic) => diagnostic.code.startsWith('functional-style'))
    .map((diagnostic) => `${diagnostic.code.replace(/^functional-style\((.*)\)$/, '$1')}:${diagnostic.labels[0].span.line}`)
    .sort()
}

/** Findings of the functional style rules alone; the cost comment has its own tests below. */
const style = (filePath, source) => lint(filePath, source).filter((finding) => !finding.startsWith('cost-comment'))

describe('functional style lint', () => {
  it('AC1: reports every kind of loop statement', () => {
    const source = [
      'export function loops(items: number[], record: Record<string, number>) {',
      '  for (let i = 0; i < items.length; i++) items[i]',
      '  for (const key in record) record[key]',
      '  for (const item of items) item',
      '  while (items.length > 9) items.pop()',
      '  do items.pop()',
      '  while (items.length > 9)',
      '}',
    ].join('\n')
    expect(style('loops.ts', source)).toEqual(['no-loop:2', 'no-loop:3', 'no-loop:4', 'no-loop:5', 'no-loop:6'])
  })

  it('AC2: reports a switch statement', () => {
    const source = ['export function pick(kind: string) {', '  switch (kind) {', "    case 'a':", '      return 1', '    default:', '      return 0', '  }', '}'].join('\n')
    expect(style('pick.ts', source)).toEqual(['no-switch:2'])
  })

  it('AC3: accepts array methods, lookup tables and the words in text', () => {
    const source = [
      "const LABEL: Record<string, string> = { a: 'A', b: 'B' }",
      'export const total = (items: number[]) => items.filter((n) => n > 0).map((n) => n * 2).reduce((sum, n) => sum + n, 0)',
      'export const label = (kind: string) => LABEL[kind]',
      "export const text = 'for a while, switch to this' // for (;;) switch",
      'export const log = (items: number[]) => items.forEach((n) => console.log(n))',
    ].join('\n')
    expect(style('ok.ts', source)).toEqual([])
  })

  it('AC4: reports an enum object outside a constants folder', () => {
    const source = "export const STATE = { ON: 'ON', OFF: 'OFF' } as const"
    expect(style('helpers/state.ts', source)).toEqual(['enum-in-constants:1'])
    expect(style('constants.ts', source)).toEqual(['enum-in-constants:1'])
    expect(style('constants/state.ts', source)).toEqual([])
    expect(style('features/meter/constants/state.ts', source)).toEqual([])
    expect(style('constants/state.mjs', "export const STATE = { ON: 'ON', OFF: 'OFF' }")).toEqual([])
  })

  it('AC5: reports an enum member whose value is not its key', () => {
    const source = ['export const INTONATION = {', "  IN_TUNE: 'in-tune',", "  SLIGHTLY_OFF: 'SLIGHTLYOFF',", "  OFF: 'OFF',", '} as const'].join('\n')
    expect(style('constants/intonation.ts', source)).toEqual(['enum-value-is-key:2', 'enum-value-is-key:3'])
  })

  it('AC5: accepts an enum object that spreads another', () => {
    const source = ["const BASE = { ON: 'ON' } as const", "export const STATE = { PAUSED: 'PAUSED', ...BASE } as const"].join('\n')
    expect(style('constants/state.ts', source)).toEqual([])
  })

  it('AC6: does not treat other objects as enum objects', () => {
    const source = [
      "export const TONES = { default: 'text-foreground', muted: 'text-muted-foreground' } as const",
      'export const LIMITS = { MAX: 10, MIN: 0 } as const',
      "export const WORDS = { SHARP: { name: 'Sharp' } }",
      'export const EMPTY = {}',
    ].join('\n')
    expect(style('tables.ts', source)).toEqual([])
  })
})

describe('cost comment lint (docs/specs/cost-comment-lint.md)', () => {
  const COST = '/** Doubles each item. Time: O(n) in the items. Space: O(n). */'
  const body = 'export const double = (items: number[]) => items.map((item) => item * 2)'

  it('AC1: reports a function that walks a collection and has no comment', () => {
    expect(lint('double.ts', body)).toEqual(['cost-comment:1'])
  })

  it.each([
    ['a function declaration', 'export function total(items: number[]) {\n  return items.reduce((sum, item) => sum + item, 0)\n}'],
    ['a function from es-toolkit', "import { sortBy } from 'es-toolkit'\nexport const sorted = (items: number[]) => sortBy(items, [(item) => item])"],
    ['a loop statement', 'export function last(items: number[]) {\n  let seen = 0\n  for (const item of items) seen = item\n  return seen\n}'],
    ['a call to itself', 'export function depth(node: { child?: object }): number {\n  return node.child ? 1 + depth(node.child) : 0\n}'],
    ['a class method', 'export class Meter {\n  peak(frame: Float32Array) {\n    return frame.reduce((max, sample) => Math.max(max, sample), 0)\n  }\n}'],
  ])('AC1: reports %s', (_what, source) => {
    expect(lint('work.ts', source).filter((finding) => finding.startsWith('cost-comment'))).toHaveLength(1)
  })

  it('AC2: reports a comment that states only one of the two costs', () => {
    expect(lint('double.ts', `/** Time: O(n). */\n${body}`)).toEqual(['cost-comment:2'])
    expect(lint('double.ts', `/** Space: O(n). */\n${body}`)).toEqual(['cost-comment:2'])
  })

  it('AC3: accepts a block comment or line comments with both costs', () => {
    expect(lint('double.ts', `${COST}\n${body}`)).toEqual([])
    expect(lint('double.ts', `// Doubles each item.\n// Time: O(n). Space: O(n).\n${body}`)).toEqual([])
    const method = 'export class Meter {\n  /** Time: O(n) in the frame. Space: O(1). */\n  peak(frame: Float32Array) {\n    return frame.reduce((max, sample) => Math.max(max, sample), 0)\n  }\n}'
    expect(lint('meter.ts', method)).toEqual([])
  })

  it('AC4: leaves a function that does a fixed amount of work alone', () => {
    const source = ["import { clamp } from 'es-toolkit'", 'export const half = (value: number) => value / 2', 'export const bounded = (value: number) => clamp(value, 0, 1)'].join('\n')
    expect(lint('fixed.ts', source)).toEqual([])
  })

  it('AC5: reports a function once however much it iterates', () => {
    const source = 'export const busy = (items: number[]) => items.filter((item) => item > 0).map((item) => item * 2).some((item) => item > 9)'
    expect(lint('busy.ts', source)).toEqual(['cost-comment:1'])
  })

  it('AC6: does not check components or test files', () => {
    expect(lint('List.tsx', 'export const List = ({ items }: { items: string[] }) => <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>')).toEqual([])
    expect(lint('double.test.ts', body)).toEqual([])
  })
})
