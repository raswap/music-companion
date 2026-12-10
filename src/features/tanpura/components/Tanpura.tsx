import { useId } from 'react'
import { Button, Collapsible, CollapsibleContent, CollapsibleTrigger, Heading, Segment, SegmentedControl, Select, SelectOption, Slider, Stack, Text, cn } from '@/components'
import type { TanpuraState } from '../constants/tanpura'
import { BRIGHTNESS_RANGE, VOLUME_RANGE } from '../data/ranges'
import { FIRST_STRING_CHOICES, chosenRecording, describeTanpura, settingSetters } from '../helpers/tanpura-view'
import { useTanpuraWords } from '../hooks/useTanpuraWords'
import type { ActiveSample, TanpuraSample, TanpuraSettings } from '../types'
import { StringBoard } from './StringBoard'

interface Props {
  settings: TanpuraSettings
  onChange: (settings: TanpuraSettings) => void
  /** The drone as the tanpura hook gives it. */
  drone: {
    state: TanpuraState
    activeSample: ActiveSample | null
    error: string | null
    samples: readonly TanpuraSample[]
    start: () => void
    stop: () => void
  }
}

/** The status line and the alert share one cell, so showing either moves nothing. */
const NOTICE = 'col-start-1 row-start-1 text-sm'

/** The drone the singer sings against: the string board, play and stop, and its settings. */
export function Tanpura({ settings, onChange, drone }: Props) {
  const view = describeTanpura(drone.state, drone.activeSample, drone.error)
  const words = useTanpuraWords(view, settings.brightness, drone.samples)
  const set = settingSetters(settings, onChange)
  const heading = useId()
  const firstString = useId()

  return (
    <Stack role="region" aria-labelledby={heading} data-state={drone.state} className="gap-3">
      <Heading level={2} id={heading}>
        {words.label}
      </Heading>
      <StringBoard firstString={settings.firstString} playing={view.playing} />
      <Button className="w-full" disabled={view.loading} focusableWhenDisabled onClick={view.playing ? drone.stop : drone.start}>
        {words.button}
      </Button>
      <Stack data-part="notice" className="grid h-16 pt-1">
        <Text role="status" tone="muted" className={NOTICE}>
          {words.status}
        </Text>
        <Text role="alert" className={cn(NOTICE, 'line-clamp-3 font-semibold text-out-of-raga', !words.alert && 'invisible')}>
          {words.alert}
        </Text>
      </Stack>
      <Stack className="gap-1">
        <Text id={firstString} className="text-sm font-semibold text-muted-foreground">
          {words.firstString}
        </Text>
        <SegmentedControl aria-labelledby={firstString} value={settings.firstString} onValueChange={set.firstString} className="w-full">
          {FIRST_STRING_CHOICES.map((choice) => (
            <Segment key={choice.id} value={choice.id} className="flex-1">
              {choice.label}
            </Segment>
          ))}
        </SegmentedControl>
      </Stack>
      <Slider label={words.volume} value={settings.volume} onValueChange={set.volume} {...VOLUME_RANGE} />
      <Collapsible>
        <CollapsibleTrigger>{words.sound}</CollapsibleTrigger>
        <CollapsibleContent className="flex flex-col gap-3">
          <Select label={words.recording} value={chosenRecording(settings.instrument, drone.samples)} onValueChange={set.instrument}>
            {words.recordings.map((option) => (
              <SelectOption key={option.value} value={option.value}>
                {option.name}
              </SelectOption>
            ))}
          </Select>
          <Slider
            label={words.brightness}
            valueText={words.brightnessValue}
            value={settings.brightness}
            onValueChange={set.brightness}
            {...BRIGHTNESS_RANGE}
          />
        </CollapsibleContent>
      </Collapsible>
    </Stack>
  )
}
