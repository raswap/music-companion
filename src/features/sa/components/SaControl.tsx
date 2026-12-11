import { useId } from 'react'
import { Button, Collapsible, CollapsibleContent, CollapsibleTrigger, Heading, Segment, SegmentedControl, Select, SelectOption, Slider, Stack, Text } from '@/components'
import { SA_OCTAVES, type SaSetting } from '@/domain'
import { FINE_RANGE } from '../data/ranges'
import { describeSa, saSetters } from '../helpers/sa-view'
import { useSaWords } from '../hooks/useSaWords'

interface Props {
  sa: SaSetting
  onChange: (sa: SaSetting) => void
  /** The frequency being sung, for setting the Sa from the voice; null when nothing is heard. */
  heardHz: number | null
}

/** The singer's Sa: its note and octave, setting it from the voice, and its fine tuning. */
export function SaControl({ sa, onChange, heardHz }: Props) {
  const view = describeSa(sa, heardHz)
  const words = useSaWords(view)
  const set = saSetters(sa, onChange, view.captured)
  const heading = useId()
  const octave = useId()
  const hint = useId()

  return (
    <Stack role="region" aria-labelledby={heading} data-voice={view.voice} className="gap-3">
      <Stack className="flex-row items-baseline justify-between gap-2">
        <Heading level={2} id={heading}>
          {words.label}
        </Heading>
        <Text data-part="line" className="h-6 w-44 shrink-0 text-right font-mono text-sm whitespace-nowrap tabular-nums">
          {words.line}
        </Text>
      </Stack>
      <Select label={words.note} value={sa.note} onValueChange={set.note}>
        {words.notes.map((option) => (
          <SelectOption key={option.note} value={option.note}>
            {option.name}
          </SelectOption>
        ))}
      </Select>
      <Stack className="gap-1">
        <Text id={octave} className="text-sm font-semibold text-muted-foreground">
          {words.octave}
        </Text>
        <SegmentedControl aria-labelledby={octave} value={sa.octave} onValueChange={set.octave} className="w-full">
          {SA_OCTAVES.map((choice) => (
            <Segment key={choice} value={choice} className="flex-1">
              {choice}
            </Segment>
          ))}
        </SegmentedControl>
      </Stack>
      <Stack className="gap-1">
        <Button
          data-part="voice"
          variant="secondary"
          className="w-full"
          aria-describedby={hint}
          disabled={!view.captured}
          focusableWhenDisabled
          onClick={set.capture}
        >
          {words.fromVoice}
        </Button>
        <Text id={hint} data-part="hint" tone="muted" className="h-10 text-sm">
          {words.hint}
        </Text>
      </Stack>
      <Collapsible>
        <CollapsibleTrigger>{words.fineTuning}</CollapsibleTrigger>
        <CollapsibleContent>
          <Slider label={words.cents} valueText={view.fine} value={sa.fineCents} onValueChange={set.fineCents} {...FINE_RANGE} />
        </CollapsibleContent>
      </Collapsible>
    </Stack>
  )
}
