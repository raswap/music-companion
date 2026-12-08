// Runs oxlint for the tests of our own lint rules.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '../..')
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
