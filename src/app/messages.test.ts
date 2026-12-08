import { groupBy } from 'es-toolkit'
import { describe, expect, it } from 'vitest'
import { messageProblems } from '@/services/i18n'

type Messages = Record<string, string>

/** Every `messages/en.ts` and `messages/hi.ts` in the app, by file path. */
const files = import.meta.glob<Record<string, Messages>>('../**/messages/{en,hi}.ts', { eager: true })

/** Each `messages/` folder with the languages found in it. */
const folders = Object.entries(
  groupBy(Object.entries(files), ([path]) => path.slice(0, path.lastIndexOf('/'))),
).map(([folder, found]) => ({ folder, ...Object.assign({}, ...found.map(([, module]) => module)) }) as { folder: string; en?: Messages; hi?: Messages })

describe('AC12: every message exists in both languages', () => {
  it('finds the message folders', () => {
    expect(folders.length).toBeGreaterThan(0)
  })

  it.each(folders)('$folder has the same messages and places in English and Hindi', ({ en, hi }) => {
    expect(en).toBeDefined()
    expect(hi).toBeDefined()
    expect(messageProblems(en!, hi!)).toEqual([])
  })
})
