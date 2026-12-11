import { useState } from 'react'
import { DEFAULT_SA, type SaSetting } from '@/domain'
import { readSetting, writeSetting } from '@/helpers/saved-setting'
import { parseSavedSa } from '../helpers/saved-sa'

const SA_STORAGE_KEY = 'music-companion.sa'

/** The singer's Sa, remembered across visits. C#3 until one is chosen. */
export function useSavedSa(): [SaSetting, (sa: SaSetting) => void] {
  const [sa, setSaState] = useState<SaSetting>(() => parseSavedSa(readSetting(SA_STORAGE_KEY)) ?? DEFAULT_SA)
  const setSa = (next: SaSetting) => {
    setSaState(next)
    writeSetting(SA_STORAGE_KEY, JSON.stringify(next))
  }
  return [sa, setSa]
}
