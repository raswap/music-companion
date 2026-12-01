import { useState } from 'react'
import { readSetting, writeSetting } from '@/helpers/saved-setting'
import { DEFAULT_TANPURA } from '../data/samples'
import type { TanpuraSettings } from '../types'

const TANPURA_STORAGE_KEY = 'music-companion.tanpura'

function loadSavedSettings(): TanpuraSettings {
  try {
    const saved = JSON.parse(readSetting(TANPURA_STORAGE_KEY) ?? 'null') as Partial<TanpuraSettings> | null
    return { ...DEFAULT_TANPURA, ...saved }
  } catch {
    return DEFAULT_TANPURA // saved value was not valid JSON
  }
}

/** The tanpura's settings, remembered across visits. */
export function useTanpuraSettings(): [TanpuraSettings, (settings: TanpuraSettings) => void] {
  const [settings, setSettingsState] = useState<TanpuraSettings>(loadSavedSettings)
  const setSettings = (next: TanpuraSettings) => {
    setSettingsState(next)
    writeSetting(TANPURA_STORAGE_KEY, JSON.stringify(next))
  }
  return [settings, setSettings]
}
