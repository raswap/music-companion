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
    expect(lint('loops.ts', source)).toEqual(['no-loop:2', 'no-loop:3', 'no-loop:4', 'no-loop:5', 'no-loop:6'])
  })

  it('AC2: reports a switch statement', () => {
    const source = ['export function pick(kind: string) {', '  switch (kind) {', "    case 'a':", '      return 1', '    default:', '      return 0', '  }', '}'].join('\n')
    expect(lint('pick.ts', source)).toEqual(['no-switch:2'])
  })

  it('AC3: accepts array methods, lookup tables and the words in text', () => {
    const source = [
      "const LABEL: Record<string, string> = { a: 'A', b: 'B' }",
      'export const total = (items: number[]) => items.filter((n) => n > 0).map((n) => n * 2).reduce((sum, n) => sum + n, 0)',
      'export const label = (kind: string) => LABEL[kind]',
      "export const text = 'for a while, switch to this' // for (;;) switch",
      'export const log = (items: number[]) => items.forEach((n) => console.log(n))',
    ].join('\n')
    expect(lint('ok.ts', source)).toEqual([])
  })

  it('AC4: reports an enum object outside a constants folder', () => {
    const source = "export const STATE = { ON: 'ON', OFF: 'OFF' } as const"
    expect(lint('helpers/state.ts', source)).toEqual(['enum-in-constants:1'])
    expect(lint('constants.ts', source)).toEqual(['enum-in-constants:1'])
    expect(lint('constants/state.ts', source)).toEqual([])
    expect(lint('features/meter/constants/state.ts', source)).toEqual([])
    expect(lint('constants/state.mjs', "export const STATE = { ON: 'ON', OFF: 'OFF' }")).toEqual([])
  })

  it('AC5: reports an enum member whose value is not its key', () => {
    const source = ['export const INTONATION = {', "  IN_TUNE: 'in-tune',", "  SLIGHTLY_OFF: 'SLIGHTLYOFF',", "  OFF: 'OFF',", '} as const'].join('\n')
    expect(lint('constants/intonation.ts', source)).toEqual(['enum-value-is-key:2', 'enum-value-is-key:3'])
  })

  it('AC5: accepts an enum object that spreads another', () => {
    const source = ["const BASE = { ON: 'ON' } as const", "export const STATE = { PAUSED: 'PAUSED', ...BASE } as const"].join('\n')
    expect(lint('constants/state.ts', source)).toEqual([])
  })

  it('AC6: does not treat other objects as enum objects', () => {
    const source = [
      "export const TONES = { default: 'text-foreground', muted: 'text-muted-foreground' } as const",
      'export const LIMITS = { MAX: 10, MIN: 0 } as const',
      "export const WORDS = { SHARP: { name: 'Sharp' } }",
      'export const EMPTY = {}',
    ].join('\n')
    expect(lint('tables.ts', source)).toEqual([])
  })
})
