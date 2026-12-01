import { afterEach, describe, expect, it, vi } from 'vitest'
import { readSetting, writeSetting } from './saved-setting'

afterEach(() => vi.unstubAllGlobals())

function stubStorage(overrides: Partial<Storage> = {}): Map<string, string> {
  const store = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
    ...overrides,
  })
  return store
}

describe('saved settings', () => {
  it('reads back what was written', () => {
    stubStorage()
    writeSetting('raga', 'todi')
    expect(readSetting('raga')).toBe('todi')
  })

  it('returns null for a setting that was never saved', () => {
    stubStorage()
    expect(readSetting('missing')).toBeNull()
  })

  it('returns null when storage refuses a read', () => {
    stubStorage({ getItem: () => { throw new Error('blocked') } })
    expect(readSetting('raga')).toBeNull()
  })

  it('drops a write when storage refuses it', () => {
    stubStorage({ setItem: () => { throw new Error('quota') } })
    expect(() => writeSetting('raga', 'todi')).not.toThrow()
  })

  it('does not throw when storage does not exist at all', () => {
    vi.stubGlobal('localStorage', undefined)
    expect(readSetting('raga')).toBeNull()
    expect(() => writeSetting('raga', 'todi')).not.toThrow()
  })
})
