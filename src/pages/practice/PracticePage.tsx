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
    <Stack className="mx-auto w-full max-w-page gap-5 px-4 pt-4 pb-8">
      <Stack as="header" className="flex-row flex-wrap items-end justify-between gap-4">
        <Stack>
          <Heading level={1} className="text-secondary">
            {say('appName')}
          </Heading>
          <Text tone="muted">{say('tagline')}</Text>
        </Stack>
        <LanguageSwitch />
      </Stack>

      {/* One order for every width (docs/specs/practice-layout.md): the grid places the regions, so focus follows the same path. */}
      <Stack as="main" className="gap-5 md:grid md:grid-cols-practice-md md:gap-x-8 lg:grid-cols-practice lg:grid-rows-practice">
        <Stack className="md:col-span-2 lg:col-span-1 lg:col-start-3 lg:row-start-1">
          <RagaCard raga={raga} onChange={setRaga} />
        </Stack>
        <Stack className="md:col-start-1 md:row-start-2 lg:row-span-2 lg:row-start-1">
          <SargamLadder raga={raga} listening={pitch.listening} reading={pitch.reading} intonation={intonation} />
        </Stack>
        <Stack className="items-center gap-4 md:col-start-2 md:row-start-2 lg:row-span-2 lg:row-start-1">
          <SurMeter
            listening={pitch.listening}
            reading={pitch.reading}
            intonation={intonation}
            notice={<RagaAlert raga={raga} varjitSwara={varjit} />}
          />
          {/* A row on a phone; from md the button and then the level are centred under the dial. */}
          <Stack className="w-full flex-row items-center justify-between gap-4 md:flex-col md:justify-start md:gap-2">
            <Button className="flex-1 md:flex-none" onClick={pitch.listening ? pitch.stop : pitch.start}>
              {say(pitch.listening ? 'stopListening' : 'startListening')}
            </Button>
            <LevelMeter level={pitch.level} listening={pitch.listening} />
          </Stack>
          <Stack className="w-full">
            <ListenAlert problem={pitch.problem} />
          </Stack>
          <MicSettings mic={pitch} tanpuraPlaying={tanpura.playing} />
        </Stack>
        <Stack className="gap-5 md:col-span-2 lg:col-span-1 lg:col-start-3 lg:row-start-2">
          <PitchTape history={pitch.history} raga={raga} />
          <SaControl sa={sa} onChange={setSa} heardHz={pitch.reading?.frequency ?? null} />
          <Tanpura settings={tanpuraSettings} onChange={setTanpuraSettings} drone={tanpura} />
        </Stack>
      </Stack>

      <Stack as="footer">
        <Text tone="muted" className="text-center text-sm">
          {say('privacy')}
        </Text>
      </Stack>
    </Stack>
  )
}
