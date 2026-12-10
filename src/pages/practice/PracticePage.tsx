import { useMemo, useState } from 'react'
import { Button, Heading, Stack, Text, cn } from '@/components'
import { DEFAULT_SA, classify, saToHz, type SaSetting } from '@/domain'
import { LanguageSwitch } from '@/features/language'
import { InputLevel, MicSelector } from '@/features/microphone'
import { PitchTape } from '@/features/pitch-tape'
import { RagaAlert, RagaCard, useSavedRaga } from '@/features/raga'
import { SaSelector } from '@/features/sa'
import { SargamLadder } from '@/features/sargam-ladder'
import { SurMeter } from '@/features/sur-meter'
import { TanpuraControls, useTanpura, useTanpuraSettings } from '@/features/tanpura'
import { useMessages } from '@/hooks/useMessages'
import { usePitch } from '@/hooks/usePitch'
import { useHeldVarjit } from './hooks/useHeldVarjit'
import { useRagaColours } from './hooks/useRagaColours'
import './practice.css'

/** The practice screen: lays out the features and connects them. */
export function PracticePage() {
  const say = useMessages('practice')
  const [raga, setRaga] = useSavedRaga()
  const [sa, setSa] = useState<SaSetting>(DEFAULT_SA)
  const [tanpuraSettings, setTanpuraSettings] = useTanpuraSettings()
  const saHz = useMemo(() => saToHz(sa), [sa])

  const pitch = usePitch(saHz)
  const tanpura = useTanpura(saHz, tanpuraSettings)

  const intonation = pitch.reading ? classify(raga, pitch.reading) : null
  const varjit = useHeldVarjit(pitch.reading, raga)
  useRagaColours(raga)

  return (
    <main className="app">
      <header className="app-header">
        <div>
          <Heading level={1} className="text-secondary">
            {say('appName')}
          </Heading>
          <Text tone="muted">{say('tagline')}</Text>
        </div>
        <LanguageSwitch />
      </header>

      <RagaCard raga={raga} onChange={setRaga} />

      <section className="feedback">
        <Stack className="items-center gap-4 md:flex-row md:justify-center md:gap-8">
          <SargamLadder raga={raga} listening={pitch.listening} reading={pitch.reading} intonation={intonation} />
          <SurMeter
            listening={pitch.listening}
            reading={pitch.reading}
            intonation={intonation}
            notice={<RagaAlert raga={raga} varjitSwara={varjit} />}
          />
        </Stack>
        <div className="row between">
          <Button onClick={pitch.listening ? pitch.stop : pitch.start}>
            {say(pitch.listening ? 'stopListening' : 'startListening')}
          </Button>
          {/* Always there, so the row keeps its height; it shows only while listening. */}
          <Stack className={cn(!pitch.listening && 'invisible')}>
            <InputLevel level={pitch.level} />
          </Stack>
        </div>
        <PitchTape history={pitch.history} raga={raga} />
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
          state={tanpura.state}
          playing={tanpura.playing}
          activeSample={tanpura.activeSample}
          samples={tanpura.samples}
          error={tanpura.error}
          onStart={tanpura.start}
          onStop={tanpura.stop}
        />
      </div>

      <footer className="app-footer">
        <p>{say('privacy')}</p>
      </footer>
    </main>
  )
}
