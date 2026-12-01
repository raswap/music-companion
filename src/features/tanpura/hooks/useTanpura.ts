import { useCallback, useEffect, useRef, useState } from 'react'
import { ensureAudioRunning } from '@/services/audio-context'
import { TANPURA_SAMPLES } from '../data/samples'
import { describeSample, pickSample } from '../helpers/instruments'
import { loadLocalSamples } from '../services/local-samples'
import { Tanpura } from '../services/tanpura'
import type { ActiveSample, TanpuraSample, TanpuraSettings } from '../types'

export function useTanpura(saHz: number, settings: TanpuraSettings) {
  const [playing, setPlaying] = useState(false)
  const [mode, setMode] = useState<'sample' | 'synth' | null>(null)
  const [activeSample, setActiveSample] = useState<ActiveSample | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [samples, setSamples] = useState<readonly TanpuraSample[]>(TANPURA_SAMPLES)
  const tanpuraRef = useRef<Tanpura | null>(null)

  // Local development recordings, if scripts/fetch-local-tanpura.mjs has run.
  useEffect(() => {
    let cancelled = false
    void loadLocalSamples().then((local) => {
      if (!cancelled && local.length) setSamples([...local, ...TANPURA_SAMPLES])
    })
    return () => {
      cancelled = true
    }
  }, [])

  const chosen = pickSample(saHz, settings.instrument, settings.firstString, samples)

  const start = useCallback(async () => {
    try {
      const ctx = await ensureAudioRunning()
      tanpuraRef.current ??= new Tanpura(ctx)
      await tanpuraRef.current.start({
        saHz,
        firstString: settings.firstString,
        volume: settings.volume,
        brightness: settings.brightness,
        sample: chosen,
      })
      setMode(tanpuraRef.current.mode)
      setActiveSample(tanpuraRef.current.mode === 'sample' ? describeSample(chosen, saHz) : null)
      setPlaying(true)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    }
  }, [saHz, settings.firstString, settings.volume, settings.brightness, chosen])

  const stop = useCallback(() => {
    tanpuraRef.current?.stop()
    setPlaying(false)
    setMode(null)
    setActiveSample(null)
  }, [])

  // Follow Sa / first-string / volume changes while playing. A newer change
  // cancels the state update of an older, still-loading one.
  useEffect(() => {
    if (!playing || !tanpuraRef.current) return
    let cancelled = false
    void tanpuraRef.current
      .update({
        saHz,
        firstString: settings.firstString,
        volume: settings.volume,
        brightness: settings.brightness,
        sample: chosen,
      })
      .then(() => {
        if (cancelled) return
        const m = tanpuraRef.current?.mode ?? null
        setMode(m)
        setActiveSample(m === 'sample' ? describeSample(chosen, saHz) : null)
      })
    return () => {
      cancelled = true
    }
  }, [playing, saHz, settings.firstString, settings.volume, settings.brightness, chosen])

  useEffect(() => () => tanpuraRef.current?.stop(), [])

  return { playing, mode, activeSample, error, samples, start, stop }
}
