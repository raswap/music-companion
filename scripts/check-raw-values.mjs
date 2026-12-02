// Fails when a page, feature or kit component contains a visual value that
// is not a token. Run with `pnpm check:tokens`; the rules it applies are in
// docs/specs/raw-value-guard.md.
import fs from 'node:fs'
import path from 'node:path'
import { checkFiles, isScanned } from './lib/raw-values.mjs'

// Files written before the UI kit. Take a file off this list in the pull
// request that moves it onto the kit; never add one.
const LEGACY = ['src/features/pitch-tape/components/PitchTape.tsx', 'src/pages/practice/practice.css']

const files = fs
  .readdirSync('src', { recursive: true })
  .map((entry) => path.posix.join('src', entry.split(path.sep).join('/')))
  .filter(isScanned)
  .map((file) => ({ path: file, text: fs.readFileSync(file, 'utf8') }))

const { findings, stale } = checkFiles(files, LEGACY)

for (const { path: file, line, kind, value } of findings) console.error(`${file}:${line}  ${kind}  ${value}`)
for (const file of stale) console.error(`${file}  is on the legacy list but has no raw values: remove it from scripts/check-raw-values.mjs`)

if (findings.length > 0) console.error(`\n${findings.length} raw value(s). Use a token from src/app/theme.css, or add one there.`)
if (findings.length > 0 || stale.length > 0) process.exit(1)
console.log(`No raw values in ${files.length} files.`)
