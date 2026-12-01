import { useEffect, useMemo, useRef, useState } from 'react'
import {
  DEFAULT_SA,
  NoteStabilizer,
  YAMAN,
  classify,
  isAllowed,
  ragaById,
  saToHz,
  type Raga,
  type SaSetting,
  type SwaraId,
} from '@/domain'
import { InputLevel, MicSelector } from '@/features/microphone'
import { PitchTape } from '@/features/pitch-tape'
import { RagaAlert, RagaSelector } from '@/features/raga'
import { SaSelector } from '@/features/sa'
import { CentsMeter, SwaraDisplay } from '@/features/sur-meter'
import { DEFAULT_TANPURA, TanpuraControls, useTanpura, type TanpuraSettings } from '@/features/tanpura'
import { readSetting, writeSetting } from '@/helpers/saved-setting'
import { usePitch } from '@/hooks/usePitch'
import './practice.css'

const RAGA_STORAGE_KEY = 'music-companion.raga'
const TANPURA_STORAGE_KEY = 'music-companion.tanpura'

function loadSavedTanpura(): TanpuraSettings {
  try {
    const saved = JSON.parse(readSetting(TANPURA_STORAGE_KEY) ?? 'null') as Partial<TanpuraSettings> | null
    return { ...DEFAULT_TANPURA, ...saved }
  } catch {
    return DEFAULT_TANPURA // saved value was not valid JSON
  }
}

function loadSavedRaga(): Raga {
  return ragaById(readSetting(RAGA_STORAGE_KEY) ?? '') ?? YAMAN
}

export function PracticePage() {
  const [raga, setRagaState] = useState<Raga>(loadSavedRaga)
  const setRaga = (next: Raga) => {
    setRagaState(next)
    writeSetting(RAGA_STORAGE_KEY, next.id)
  }
  const [sa, setSa] = useState<SaSetting>(DEFAULT_SA)
  const [tanpuraSettings, setTanpuraSettingsState] = useState<TanpuraSettings>(loadSavedTanpura)
  const setTanpuraSettings = (next: TanpuraSettings) => {
    setTanpuraSettingsState(next)
    writeSetting(TANPURA_STORAGE_KEY, JSON.stringify(next))
  }
  const saHz = useMemo(() => saToHz(sa), [sa])

  const pitch = usePitch(saHz)
  const tanpura = useTanpura(saHz, tanpuraSettings)

  const intonation = pitch.reading ? classify(raga, pitch.reading) : null

  // Only warn about varjit swaras once they have been held, not on passing glides.
  const stabilizer = useRef(new NoteStabilizer({ holdMs: 200 }))
  const [varjit, setVarjit] = useState<SwaraId | null>(null)
  useEffect(() => {
    const confirmed = stabilizer.current.push(
      pitch.reading?.swara.id ?? null,
      pitch.reading?.octave ?? 0,
      performance.now(),
    )
    const held = stabilizer.current.current
    if (confirmed || !held) {
      setVarjit(held && !isAllowed(raga, held.swara) ? held.swara : null)
    }
  }, [pitch.reading, raga])

  // A new raga changes what counts as varjit; re-evaluate the held note.
  useEffect(() => {
    const held = stabilizer.current.current
    setVarjit(held && !isAllowed(raga, held.swara) ? held.swara : null)
  }, [raga])

  return (
    <main className="app">
      <header className="app-header">
        <div>
          <h1>Music Companion</h1>
          <p className="subtitle">Practice with tanpura and live swara feedback</p>
        </div>
        <RagaSelector raga={raga} onChange={setRaga} />
      </header>

      <section className="feedback">
        <SwaraDisplay reading={pitch.reading} intonation={intonation} />
        <CentsMeter cents={pitch.reading?.cents ?? null} intonation={intonation} />
        <RagaAlert raga={raga} varjitSwara={varjit} />
        <PitchTape history={pitch.history} raga={raga} />
        <div className="row between">
          <button type="button" className={pitch.listening ? 'active' : ''} onClick={pitch.listening ? pitch.stop : pitch.start}>
            {pitch.listening ? 'Stop listening' : 'Start listening'}
          </button>
          {pitch.listening && <InputLevel level={pitch.level} />}
        </div>
        <MicSelector
          devices={pitch.devices}
          deviceId={pitch.deviceId}
          activeDevice={pitch.activeDevice}
          listening={pitch.listening}
          onChange={(id) => void pitch.setDeviceId(id)}
          echoCancellation={pitch.echoCancellation}
          activeEchoCancellation={pitch.activeEchoCancellation}
          onEchoCancellationChange={(on) => void pitch.setEchoCancellation(on)}
          tanpuraPlaying={tanpura.playing}
        />
        {pitch.error && <p className="error">{pitch.error}</p>}
      </section>

      <div className="controls">
        <SaSelector sa={sa} onChange={setSa} detectedHz={pitch.reading?.frequency ?? null} />
        <TanpuraControls
          settings={tanpuraSettings}
          onChange={setTanpuraSettings}
          playing={tanpura.playing}
          mode={tanpura.mode}
          activeSample={tanpura.activeSample}
          samples={tanpura.samples}
          error={tanpura.error}
          onStart={tanpura.start}
          onStop={tanpura.stop}
        />
      </div>

      <footer className="app-footer">
        <p>Audio stays on your device. Nothing is recorded or uploaded.</p>
      </footer>
    </main>
  )
}
