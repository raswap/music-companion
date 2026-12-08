import { describe, expect, it } from 'vitest'
import { messageProblems } from '@/services/i18n'
import en from './en.json'
import hi from './hi.json'

type Group = Record<string, string>
const groups = Object.keys(en) as Array<keyof typeof en>
const hindi: Record<string, Group | undefined> = hi

describe('AC12: every message exists in both languages', () => {
  it('there are messages to compare', () => {
    expect(groups.length).toBeGreaterThan(0)
  })

  it('both files have the same groups', () => {
    expect(Object.keys(hi).toSorted()).toEqual(Object.keys(en).toSorted())
  })

  it.each(groups)('the "%s" group has the same messages and places in English and Hindi', (group) => {
    expect(messageProblems(en[group], hindi[group] ?? {})).toEqual([])
  })
})
