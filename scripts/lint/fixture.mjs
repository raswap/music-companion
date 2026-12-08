// Runs oxlint for the tests of our own lint rules.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

export const ROOT = path.resolve(import.meta.dirname, '../..')
const OXLINT = path.join(ROOT, 'node_modules/.bin/oxlint')

/** oxlint's diagnostics as data. It exits non-zero when it finds errors; its report is on stdout either way. */
function diagnostics(args) {
  try {
    return JSON.parse(execFileSync(OXLINT, [...args, '--format', 'json'], { encoding: 'utf8' })).diagnostics
  } catch (error) {
    return JSON.parse(error.stdout).diagnostics
  }
}

/**
 * Lints one source file with the repository's rules, at a path such as
 * `constants/state.ts`, and returns `rule:line` for each finding of the
 * named plugin.
 * Time: O(n log n) in the findings, for the sort. Space: O(n).
 */
export function lintFixture(plugin, filePath, source) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `${plugin}-`))
  fs.mkdirSync(path.dirname(path.join(dir, filePath)), { recursive: true })
  fs.writeFileSync(path.join(dir, filePath), source)
  const found = diagnostics(['-c', path.join(ROOT, '.oxlintrc.json'), dir])
  fs.rmSync(dir, { recursive: true })
  return found
    .filter((diagnostic) => diagnostic.code.startsWith(plugin))
    .map((diagnostic) => `${diagnostic.code.replace(/^.*\((.*)\)$/, '$1')}:${diagnostic.labels[0].span.line}`)
    .sort()
}

/**
 * Lints files of the repository with some rules of one plugin of ours
 * switched on and nothing switched off, and returns the files it
 * reported, relative to the repository.
 * Time: O(n) in the findings. Space: O(n).
 */
export function filesReported(pluginFile, rules, files) {
  if (files.length === 0) return []
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lint-rule-'))
  const config = path.join(dir, 'oxlintrc.json')
  fs.writeFileSync(config, JSON.stringify({ jsPlugins: [path.join(ROOT, pluginFile)], rules: Object.fromEntries(rules.map((rule) => [rule, 'error'])) }))
  const found = diagnostics(['-c', config, ...files.map((file) => path.join(ROOT, file))])
  fs.rmSync(dir, { recursive: true })
  const plugin = rules[0].split('/')[0]
  return [...new Set(found.filter((diagnostic) => diagnostic.code.startsWith(plugin)).map((diagnostic) => path.relative(ROOT, path.resolve(ROOT, diagnostic.filename))))]
}
