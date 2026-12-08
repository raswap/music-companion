type Messages = Record<string, string>

const PLACE = /\{\{\s*(\w+)\s*\}\}/g

/**
 * The places in a message, in alphabetical order, so two languages can
 * order their words differently: "{{swara}} in {{raga}}" gives "raga, swara".
 * Time: O(k + p log p) for a message of length k with p places. Space: O(p).
 */
const places = (message: string): string =>
  [...message.matchAll(PLACE)]
    .map((match) => match[1])
    .toSorted()
    .join(', ')

/** What is wrong with one translated message, as a list of none or one. */
function problemWith(name: string, english: string, translated: string | undefined): string[] {
  if (translated === undefined) return [`${name}: missing`]
  if (translated.trim() === '') return [`${name}: empty`]
  const [expected, found] = [places(english), places(translated)]
  return expected === found ? [] : [`${name}: places differ (${expected} / ${found})`]
}

/**
 * Everything that stops another language's messages from matching the
 * English ones: a message missing, empty, with different places, or one
 * that English does not have. Empty when the two match.
 * Time: O(m · k) for m messages of length up to k. Space: O(m).
 */
export function messageProblems(english: Messages, other: Messages): string[] {
  const translated = Object.entries(english).flatMap(([name, text]) => problemWith(name, text, other[name]))
  const extra = Object.keys(other)
    .filter((name) => !Object.hasOwn(english, name))
    .map((name) => `${name}: not in English`)
  return [...translated, ...extra]
}
