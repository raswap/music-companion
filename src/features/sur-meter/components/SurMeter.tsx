import type { ReactNode } from 'react'
import { Stack, Text, cn } from '@/components'
import { SWARA_MARK } from '@/helpers/swara-mark'
import { METER_STATE, type MeterState } from '../constants/meter'
import { describeMeter, type MeterInput } from '../helpers/meter'
import { useMeterWords } from '../hooks/useMeterWords'
import { DialFace } from './DialFace'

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

/** Labels longer than this get the smaller swara size so they stay inside the dial. */
const SHORT_LABEL = 2

interface Props extends MeterInput {
  /** What the page wants shown in the line under the dial: the raga alert. It lies over the hint. */
  notice?: ReactNode
}

/**
 * The dial that shows which swara is being sung and how far it is from exact.
 *
 * Nothing in it moves when the state changes (docs/specs/stable-layout.md):
 * the two lines keep their height when they are empty, and each thing inside
 * the dial has a box of fixed size at a fixed place, laid over the dial.
 */
export function SurMeter({ notice, ...input }: Props) {
  const view = describeMeter(input)
  const words = useMeterWords(view)
  const { state, reading, cents, needle } = view
  const { ink } = LOOK[state]

  return (
    <Stack role="group" aria-label={words.label} data-state={state} className="@container w-full max-w-dial items-center gap-4">
      <Text role="status" className="sr-only">
        {words.status}
      </Text>
      <Text data-part="reading" tone="muted" className="h-5 w-full text-right font-mono text-sm tabular-nums">
        {words.reading}
      </Text>
      <Stack className="relative aspect-square w-full">
        <DialFace state={state} needle={needle} />
        {reading && (
          <Stack
            className={cn(
              'absolute inset-x-0 top-1/5 h-2/5 flex-row items-stretch justify-center gap-3',
              state === METER_STATE.OUT_OF_RAGA && 'animate-shake motion-reduce:animate-none',
            )}
          >
            <Text
              data-part="swara"
              className={cn(
                'flex w-3/5 items-end justify-end font-display tracking-display',
                ink,
                reading.swara.label.length > SHORT_LABEL ? 'text-dial-swara-long' : 'text-dial-swara',
              )}
            >
              {reading.swara.label}
            </Text>
            <Stack className="w-1/5 items-start justify-end">
              <Text data-part="devanagari" lang="hi" data-form={reading.swara.form} className={cn('font-display text-dial-script', SWARA_MARK[reading.swara.form])}>
                {reading.swara.devanagari}
              </Text>
            </Stack>
          </Stack>
        )}
        {cents && (
          // A box of fixed width, centred, with its text starting at the left edge: a centred
          // number would slide sideways every time it gained or lost a digit.
          <Text data-part="cents" className={cn('absolute top-3/5 left-1/2 w-1/5 -translate-x-1/2 text-left font-display text-dial-cents tabular-nums', ink)}>
            {cents}
          </Text>
        )}
        <Text
          data-part="pill"
          className={cn('absolute top-3/4 left-1/2 flex h-9 w-40 -translate-x-1/2 items-center justify-center gap-2 rounded-full text-sm font-semibold', LOOK[state].pill)}
        >
          {words.pill}
        </Text>
      </Stack>
      <Stack data-part="line" className="grid h-16 w-full">
        {words.hint && (
          <Text
            data-part="hint"
            className="col-start-1 row-start-1 flex items-center bg-slightly-off px-4 text-sm font-semibold text-slightly-off-foreground shadow-md md:text-base"
          >
            {words.hint}
          </Text>
        )}
        <Stack className="col-start-1 row-start-1">{notice}</Stack>
      </Stack>
    </Stack>
  )
}
