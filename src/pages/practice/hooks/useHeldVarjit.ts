import { useEffect, useRef, useState } from 'react'
import { NoteStabilizer, isAllowed, type Raga, type SwaraId, type SwaraReading } from '@/domain'

/**
 * The varjit (out-of-raga) swara the singer is currently holding, or null.
 *
 * This is where the pitch reading meets the raga rules. A swara only counts
 * once it has been held for 200 ms, so passing through a note in a meend or
 * gamak does not raise a warning.
 */
export function useHeldVarjit(reading: SwaraReading | null, raga: Raga): SwaraId | null {
  const stabilizer = useRef(new NoteStabilizer({ holdMs: 200 }))
  const [varjit, setVarjit] = useState<SwaraId | null>(null)

  useEffect(() => {
    const confirmed = stabilizer.current.push(reading?.swara.id ?? null, reading?.octave ?? 0, performance.now())
    const held = stabilizer.current.current
    if (confirmed || !held) {
      setVarjit(held && !isAllowed(raga, held.swara) ? held.swara : null)
    }
  }, [reading, raga])

  // A new raga changes what counts as varjit; re-evaluate the held note.
  useEffect(() => {
    const held = stabilizer.current.current
    setVarjit(held && !isAllowed(raga, held.swara) ? held.swara : null)
  }, [raga])

  return varjit
}
