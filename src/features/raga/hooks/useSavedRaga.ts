import { useState } from 'react'
import { YAMAN, ragaById, type Raga } from '@/domain'
import { readSetting, writeSetting } from '@/helpers/saved-setting'

const RAGA_STORAGE_KEY = 'music-companion.raga'

/** The chosen raga, remembered across visits. Yaman until one is chosen. */
export function useSavedRaga(): [Raga, (raga: Raga) => void] {
  const [raga, setRagaState] = useState<Raga>(() => ragaById(readSetting(RAGA_STORAGE_KEY) ?? '') ?? YAMAN)
  const setRaga = (next: Raga) => {
    setRagaState(next)
    writeSetting(RAGA_STORAGE_KEY, next.id)
  }
  return [raga, setRaga]
}
