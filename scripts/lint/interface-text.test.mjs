import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { ROOT, filesReported, lintFixture } from './fixture.mjs'

const RULE = 'interface-text/no-literal-text'

/** A component whose markup is the given lines; the first of them is line 3 of the file. */
const component = (...lines) =>
  ['export function Sample({ on, name, say }: { on: boolean; name: string; say: (name: string) => string }) {', '  return (', ...lines, '  )', '}'].join('\n')

/** The lines the rule reports in a component with this markup. */
const reported = (lines, filePath = 'components/Sample.tsx') =>
  lintFixture('interface-text', filePath, component(...lines)).map((finding) => Number(finding.split(':')[1]))

const config = JSON.parse(fs.readFileSync(path.join(ROOT, '.oxlintrc.json'), 'utf8'))
/** The components written before the rule, where it is switched off. */
const legacy = config.overrides.find((override) => override.rules[RULE] === 'off')?.files ?? []

describe('interface text lint', () => {
  it('AC1: reports text written between tags, in any script', () => {
    expect(reported(['<p>Paused</p>'])).toEqual([3])
    expect(reported(['<p>रुका हुआ</p>'])).toEqual([3])
    expect(reported(['<>', '  Listening', '</>'])).toEqual([4])
  })

  it('AC2: reports a literal in braces, and both sides of a choice', () => {
    expect(reported(["<p>{'Paused'}</p>"])).toEqual([3])
    expect(reported(['<p>{`Singing ${name}`}</p>'])).toEqual([3])
    expect(reported(["<p>{on ? 'Stop listening' : 'Start listening'}</p>"])).toEqual([3, 3])
    expect(reported(["<p>{on && 'Listening'}</p>"])).toEqual([3])
    expect(reported(["<p>{name || 'Nobody'}</p>"])).toEqual([3])
    expect(reported(["<p>{name ?? 'Nobody'}</p>"])).toEqual([3])
  })

  it('AC3: reports a string given to an attribute that is shown or read out', () => {
    expect(reported(['<button aria-label="Close" />'])).toEqual([3])
    expect(reported(["<img alt={'A tanpura'} />"])).toEqual([3])
    expect(reported(["<input placeholder={on ? 'Search ragas' : 'Off'} />"])).toEqual([3, 3])
    expect(reported(['<p title="More" aria-description="Opens the list" aria-valuetext="Loud" />'])).toEqual([3, 3, 3])
  })

  it('AC4: accepts a message, another expression, and a literal with no letter in it', () => {
    expect(reported(['<>', "<p>{say('paused')}</p>", '<p>{name}</p>', "<p>{' · '}</p>", '<p>+4 · 2</p>', '</>'])).toEqual([])
    expect(reported(["<button aria-label={say('close')} title={name} />"])).toEqual([])
    expect(reported(['<p>{`${name}`}</p>'])).toEqual([])
  })

  it('AC5: accepts a string given to any other attribute', () => {
    expect(reported(['<button className="flex gap-2" data-part="pill" id="raga" role="status" type="button" lang="hi" key="a" />'])).toEqual([])
  })

  it('AC6: reports each piece of text once, on its own line', () => {
    expect(reported(['<div>', '  <p>One</p>', '  <section>', '    <p>Two</p>', '  </section>', '</div>'])).toEqual([4, 6])
  })

  it('AC7: does not check test files', () => {
    expect(reported(['<p>Paused</p>'], 'components/Sample.test.tsx')).toEqual([])
  })

  it('AC7: the rule is on for the repository, and the legacy list names files that exist', () => {
    expect(config.rules[RULE]).toBe('error')
    expect(legacy.length).toBeGreaterThan(0)
    expect(legacy.filter((file) => !fs.existsSync(path.join(ROOT, file)))).toEqual([])
  })

  it('AC8: every file on the legacy list still has text in it', () => {
    const withText = filesReported('scripts/lint/interface-text.mjs', [RULE], legacy)
    expect(legacy.filter((file) => !withText.includes(file))).toEqual([])
  })
})
