import { Button, Heading, Stack, Text } from '@/components'
import { classify, saToHz } from '@/domain'
import { LanguageSwitch } from '@/features/language'
import { LevelMeter, ListenAlert, MicSettings } from '@/features/microphone'
import { PitchTape } from '@/features/pitch-tape'
import { RagaAlert, RagaCard, useSavedRaga } from '@/features/raga'
import { SaControl, useSavedSa } from '@/features/sa'
import { SargamLadder } from '@/features/sargam-ladder'
import { SurMeter } from '@/features/sur-meter'
import { Tanpura, useTanpura, useTanpuraSettings } from '@/features/tanpura'
import { useMessages } from '@/hooks/useMessages'
import { usePitch } from '@/hooks/usePitch'
import { useHeldVarjit } from './hooks/useHeldVarjit'
import { useRagaColours } from './hooks/useRagaColours'
import './practice.css'

/** The practice screen: lays out the features and connects them. */
export function PracticePage() {
  const say = useMessages('practice')
  const [raga, setRaga] = useSavedRaga()
  const [sa, setSa] = useSavedSa()
  const [tanpuraSettings, setTanpuraSettings] = useTanpuraSettings()
  const saHz = saToHz(sa)

  const pitch = usePitch(saHz)
  const tanpura = useTanpura(saHz, tanpuraSettings)

  const intonation = pitch.reading ? classify(raga, pitch.reading) : null
  const varjit = useHeldVarjit(pitch.reading, raga)
  useRagaColours(raga)

  return (
    <Stack className="app">
      <Stack as="header" className="flex-row flex-wrap items-end justify-between gap-4">
        <Stack>
          <Heading level={1} className="text-secondary">
            {say('appName')}
          </Heading>
          <Text tone="muted">{say('tagline')}</Text>
        </Stack>
        <LanguageSwitch />
      </Stack>

      <Stack as="main" className="gap-5">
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
            <LevelMeter level={pitch.level} listening={pitch.listening} />
          </div>
          <ListenAlert problem={pitch.problem} />
          <PitchTape history={pitch.history} raga={raga} />
          <MicSettings mic={pitch} tanpuraPlaying={tanpura.playing} />
        </section>

        <div className="controls">
          <SaControl sa={sa} onChange={setSa} heardHz={pitch.reading?.frequency ?? null} />
          <Tanpura settings={tanpuraSettings} onChange={setTanpuraSettings} drone={tanpura} />
        </div>
      </Stack>

      <Stack as="footer">
        <Text tone="muted" className="text-center text-sm">
          {say('privacy')}
        </Text>
      </Stack>
    </Stack>
  )
}
