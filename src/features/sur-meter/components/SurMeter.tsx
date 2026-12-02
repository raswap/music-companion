import { Stack, Text, cn } from '@/components'
import type { Saptak, SwaraForm } from '@/domain'
import { METER_STATE, type MeterState } from '../constants/meter'
import { describeMeter, type MeterInput } from '../helpers/meter'
import { DialFace } from './DialFace'

const SAPTAK_LABEL: Record<Saptak, string> = {
  'ati-mandra': 'ati mandra',
  mandra: 'mandra',
  madhya: 'madhya',
  taar: 'taar',
  'ati-taar': 'ati taar',
}

const QUIET = { ink: 'text-muted-foreground', pill: 'bg-background text-muted-foreground' }
const OFF_PITCH = { ink: 'text-primary-foreground', pill: 'bg-primary-foreground text-slightly-off' }
/** Colour of the type on the dial and of the status pill, by state. */
const LOOK: Record<MeterState, { ink: string; pill: string }> = {
  [METER_STATE.PAUSED]: QUIET,
  [METER_STATE.SILENT]: QUIET,
  [METER_STATE.IN_TUNE]: {
    ink: 'text-primary-foreground',
    pill: 'bg-primary-foreground text-in-tune before:size-2 before:animate-pulse before:rounded-full before:bg-current motion-reduce:before:animate-none',
  },
  [METER_STATE.SLIGHTLY_OFF]: OFF_PITCH,
  [METER_STATE.OFF]: OFF_PITCH,
  [METER_STATE.OUT_OF_RAGA]: { ink: 'text-out-of-raga', pill: 'bg-out-of-raga text-out-of-raga-foreground' },
}

/** Bhatkhande notation: a line below a komal swara, a stroke above tivra Ma. */
const MARK: Record<SwaraForm, string> = {
  shuddh: '',
  komal: 'underline decoration-4 underline-offset-8',
  tivra: 'relative before:absolute before:bottom-full before:left-1/2 before:h-4 before:w-1 before:-translate-x-1/2 before:bg-current',
}

/** Labels longer than this get the smaller swara size so they stay inside the dial. */
const SHORT_LABEL = 2

/** The dial that shows which swara is being sung and how far it is from exact. */
export function SurMeter(props: MeterInput) {
  const { state, reading, pill, cents, needle, hint, status } = describeMeter(props)
  const { ink } = LOOK[state]

  return (
    <Stack role="group" aria-label="Sur meter" data-state={state} className="@container w-full max-w-dial items-center gap-4">
      <Text role="status" className="sr-only">
        {status}
      </Text>
      {reading && (
        <Text data-part="reading" tone="muted" className="self-end font-mono text-sm tabular-nums">
          {`${reading.frequency.toFixed(1)} Hz · ${SAPTAK_LABEL[reading.saptak]}`}
        </Text>
      )}
      <Stack className="relative aspect-square w-full items-center justify-center gap-2">
        <DialFace state={state} needle={needle} />
        {reading && (
          <Stack
            className={cn('relative flex-row items-end gap-3', state === METER_STATE.OUT_OF_RAGA && 'animate-shake motion-reduce:animate-none')}
          >
            <Text
              data-part="swara"
              className={cn('font-display tracking-display', ink, reading.swara.label.length > SHORT_LABEL ? 'text-dial-swara-long' : 'text-dial-swara')}
            >
              {reading.swara.label}
            </Text>
            <Text data-part="devanagari" data-form={reading.swara.form} className={cn('font-display text-dial-script', MARK[reading.swara.form])}>
              {reading.swara.devanagari}
            </Text>
          </Stack>
        )}
        {cents && (
          <Text data-part="cents" className={cn('relative font-display text-dial-cents', ink)}>
            {cents}
          </Text>
        )}
        <Text data-part="pill" className={cn('relative flex h-9 items-center gap-2 rounded-full px-4 text-sm font-semibold', LOOK[state].pill)}>
          {pill}
        </Text>
      </Stack>
      {hint && (
        <Text data-part="hint" className="flex h-control w-full items-center bg-slightly-off px-4 font-semibold text-slightly-off-foreground shadow-md">
          {hint}
        </Text>
      )}
    </Stack>
  )
}
