import { describe, expect, it } from 'vitest'
import { cn } from './cn'

describe('cn', () => {
  it('joins class names and skips falsy values', () => {
    expect(cn('m-0', false, undefined, 'font-sans')).toBe('m-0 font-sans')
  })

  it('lets a later class override an earlier one for the same property', () => {
    expect(cn('bg-foreground px-6', 'bg-primary')).toBe('px-6 bg-primary')
  })

  it('keeps a size or weight token and a colour or family apart', () => {
    expect(cn('text-display', 'text-primary')).toBe('text-display text-primary')
    expect(cn('font-sans', 'font-regular')).toBe('font-sans font-regular')
    expect(cn('shadow-md', 'shadow-primary')).toBe('shadow-md shadow-primary')
  })
})
