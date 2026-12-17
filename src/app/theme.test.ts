import { describe, expect, it } from 'vitest'
import { cn } from '@/components'
import themeCss from './theme.css?raw'

/** A theme namespace and a utility prefix that reads it. */
const NAMESPACES = [
  ['text', 'text'],
  ['font-weight', 'font'],
  ['font', 'font'],
  ['tracking', 'tracking'],
  ['shadow', 'shadow'],
  ['ease', 'ease'],
  ['container', 'max-w'],
  ['spacing', 'h'],
  ['radius', 'rounded'],
  ['transition-duration', 'duration'],
  ['border-width', 'border'],
  ['z-index', 'z'],
  ['animate', 'animate'],
  ['grid-template-columns', 'grid-cols'],
  ['grid-template-rows', 'grid-rows'],
] as const

/** Namespaces with no utility prefix to merge: one value each, or read in other ways. */
const OTHER_NAMESPACES = ['color', 'breakpoint'] as const

/** Token names in one namespace of theme.css: `--text-xl` gives `xl`. */
function tokens(namespace: string): string[] {
  const pattern = new RegExp(`^\\s*--${namespace}-([a-z0-9-]+):`, 'gm')
  const names = [...themeCss.matchAll(pattern)].map((match) => match[1])
  // Skip paired values (`--text-xl--line-height`) and longer namespaces (`--font-weight-*`).
  const longer = NAMESPACES.map(([other]) => other).filter((other) => other.startsWith(`${namespace}-`))
  return names.filter((name) => !name.includes('--') && !longer.some((other) => `${namespace}-${name}`.startsWith(other)))
}

describe('theme tokens', () => {
  // Tailwind only makes a utility class for a token whose name starts with
  // a namespace it knows. `--duration-fast` is a variable and nothing more;
  // `--transition-duration-fast` also gives the class `duration-fast`.
  it('every token is in a namespace that Tailwind turns into utility classes', () => {
    const known = [...NAMESPACES.map(([namespace]) => namespace), ...OTHER_NAMESPACES]
    const declared = [...themeCss.matchAll(/^\s*--([a-z0-9-]+):/gm)].map((match) => match[1])
    const stray = declared.filter((name) => name !== 'spacing' && !known.some((namespace) => name.startsWith(`${namespace}-`)))
    expect([...new Set(stray)]).toEqual([])
  })
})

describe('theme tokens and the kit class merge', () => {
  // A token the merge does not know is treated as a different kind of class
  // (a size as a colour, say) and silently fails to override its siblings.
  it.each(NAMESPACES)('the merge knows every --%s-* token', (namespace, prefix) => {
    const names = tokens(namespace)
    expect(names.length).toBeGreaterThan(0)
    for (const name of names) {
      const other = names.find((candidate) => candidate !== name) ?? name
      expect(cn(`${prefix}-${other}`, `${prefix}-${name}`)).toBe(`${prefix}-${name}`)
    }
  })
})
