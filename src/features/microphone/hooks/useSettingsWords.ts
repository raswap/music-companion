import { useMessages } from '@/hooks/useMessages'
import type { SettingsView } from '../helpers/settings-view'

/** The microphone settings' text, in the language in use. */
export interface SettingsWords {
  settings: string
  inputDevice: string
  browserDefault: string
  /** The line under the choice. Empty once the browser has given device names. */
  names: string
  echoCancellation: string
  /** The line under the switch. */
  echo: string
}

/** Turns the message names in a settings view into words, and again whenever the language changes. */
export function useSettingsWords(view: SettingsView): SettingsWords {
  const say = useMessages('microphone')
  return {
    settings: say('settings'),
    inputDevice: say('inputDevice'),
    browserDefault: say(view.browserDefault.message, { device: view.browserDefault.device }),
    names: view.namesMissing ? say('namesAfterAllowing') : '',
    echoCancellation: say('echoCancellation'),
    echo: say(view.echo),
  }
}
