import { useId } from 'react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger, Select, SelectOption, Stack, Switch, Text } from '@/components'
import { describeSettings, settingsHandlers, type MicrophoneSettings } from '../helpers/settings-view'
import { useSettingsWords } from '../hooks/useSettingsWords'

interface Props {
  /** The listening hook's choices and setters. */
  mic: MicrophoneSettings
  /** True while the tanpura plays, so the echo line can say why headphones matter. */
  tanpuraPlaying: boolean
}

/**
 * Which input the app listens to, and the browser's echo cancellation,
 * under a section that is closed until opened. The two lines under them
 * keep their height whatever they say. Device names are the browser's,
 * so page translation leaves them alone. Specified in docs/specs/microphone.md.
 */
export function MicSettings({ mic, tanpuraPlaying }: Props) {
  const view = describeSettings(mic, tanpuraPlaying)
  const words = useSettingsWords(view)
  const handle = settingsHandlers(mic)
  const names = useId()
  const echo = useId()

  return (
    <Collapsible data-part="mic-settings">
      <CollapsibleTrigger>{words.settings}</CollapsibleTrigger>
      <CollapsibleContent className="flex flex-col gap-3">
        <Stack className="gap-1">
          <Select label={words.inputDevice} value={view.chosen} onValueChange={handle.device} aria-describedby={names}>
            <SelectOption value="">{words.browserDefault}</SelectOption>
            {view.devices.map((device) => (
              <SelectOption key={device.deviceId} value={device.deviceId} translate="no">
                {device.label}
              </SelectOption>
            ))}
          </Select>
          <Text id={names} data-part="names" tone="muted" className="line-clamp-2 h-11 text-sm">
            {words.names}
          </Text>
        </Stack>
        <Stack className="gap-1">
          <Switch label={words.echoCancellation} checked={mic.echoCancellation} onCheckedChange={handle.echoCancellation} aria-describedby={echo} />
          <Text id={echo} role="status" data-part="echo" tone="muted" className="line-clamp-3 h-17 text-sm">
            {words.echo}
          </Text>
        </Stack>
      </CollapsibleContent>
    </Collapsible>
  )
}
