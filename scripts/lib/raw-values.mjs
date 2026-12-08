// Finds visual values written by hand instead of taken from a token.
// Behaviour is specified in docs/specs/raw-value-guard.md.

// Checked in this order; text matched by one kind is hidden from the next,
// so `bg-[#241c16]` is one arbitrary value and not also a hex colour.
const KINDS = [
  ['arbitrary value', /(?<![\w-])[a-z][\w:/.-]*-\[[^\]\s]+\]/g],
  ['colour function', /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(\s*[\d.][^)]*\)/g],
  ['hex colour', /(?<![\w&])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/gi],
  ['pixel length', /(?<![\w.-])(?:\d+\.?\d*|\.\d+)px\b/g],
]

const SCANNED = /^src\/(?:pages|features|components)\/.+\.(?:tsx?|css)$/
const TEST_FILE = /\.test\.tsx?$/

/** Whether the guard reads this repository-relative path. */
export function isScanned(path) {
  return SCANNED.test(path) && !TEST_FILE.test(path)
}

/**
 * Raw values in a file's text, in reading order, as `{ line, kind, value }`.
 * Time: O(c + f log f): c characters, each read once per kind of value (four), and f findings on
 * the busiest line, sorted. Space: O(c) for the lines plus O(f) for the findings.
 */
export function findRawValues(text) {
  return text.split('\n').flatMap((source, index) => {
    let rest = source
    const found = []
    for (const [kind, pattern] of KINDS) {
      rest = rest.replace(pattern, (value, offset) => {
        found.push({ line: index + 1, kind, value, offset })
        return ' '.repeat(value.length)
      })
    }
    return found.sort((a, b) => a.offset - b.offset).map(({ line, kind, value }) => ({ line, kind, value }))
  })
}

/**
 * Checks `{ path, text }` files against the list of legacy paths.
 * `findings` are raw values in scanned files that are not on the list;
 * `stale` are listed paths that are clean or gone and must come off it.
 * Time: O(c + n * l): c characters in all the files, n files and l legacy paths (each file is
 * looked up in the short legacy list). Space: O(c).
 */
export function checkFiles(files, legacy) {
  const findings = []
  const dirty = new Set()
  for (const { path, text } of files.filter((file) => isScanned(file.path))) {
    const found = findRawValues(text)
    if (found.length === 0) continue
    dirty.add(path)
    if (!legacy.includes(path)) findings.push(...found.map((finding) => ({ path, ...finding })))
  }
  return { findings, stale: legacy.filter((path) => !dirty.has(path)) }
}
