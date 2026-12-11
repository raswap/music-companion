import type { MicrophoneDevice } from '@/services/microphone'
import type { MicrophoneMessage } from '../types'

/** What the settings need from the listening hook: the choices as they stand and the two setters. */
export interface MicrophoneSettings {
  devices: readonly MicrophoneDevice[]
  /** The saved device; empty for the browser's default. */
  deviceId: string
  /** The name of the device in use while listening, as the browser gives it. */
  activeDevice: string | null
  listening: boolean
  echoCancellation: boolean
  /** Whether the device really cancels echo while listening; null when not listening or not known. */
  activeEchoCancellation: boolean | null
  setDeviceId: (id: string) => Promise<void>
  setEchoCancellation: (on: boolean) => Promise<void>
}

/** What the settings show, with their text as the names of messages. Specified in docs/specs/microphone.md, AC8 to AC12. */
export interface SettingsView {
  /** The value of the chosen option: the device's id, or empty for "Browser default". */
  chosen: string
  /** The first option: "Browser default", naming the device in use while listening on it. */
  browserDefault: { message: MicrophoneMessage; device: string }
  /** The other options: the devices the browser has named. */
  devices: readonly MicrophoneDevice[]
  /** Whether the browser has not given device names yet, which it does once the microphone is allowed. */
  namesMissing: boolean
  /** The line under the switch. */
  echo: MicrophoneMessage
}

/**
 * What the echo line says. Refused counts only while listening: that is
 * when the browser reports what the device did.
 */
const echoLine = (mic: MicrophoneSettings, tanpuraPlaying: boolean): MicrophoneMessage => {
  if (!mic.echoCancellation) return tanpuraPlaying ? 'echoOffTanpura' : 'echoOff'
  return mic.listening && mic.activeEchoCancellation === false ? 'echoRefused' : 'echoOn'
}

/**
 * Time: O(n) in the devices, to keep the named ones and find the saved one. Space: O(n).
 */
export function describeSettings(mic: MicrophoneSettings, tanpuraPlaying: boolean): SettingsView {
  const devices = mic.devices.filter((device) => device.label !== '')
  const chosen = devices.some((device) => device.deviceId === mic.deviceId) ? mic.deviceId : ''
  const named = mic.listening && chosen === '' && Boolean(mic.activeDevice)
  return {
    chosen,
    browserDefault: named ? { message: 'browserDefaultNamed', device: mic.activeDevice ?? '' } : { message: 'browserDefault', device: '' },
    devices,
    namesMissing: devices.length === 0,
    echo: echoLine(mic, tanpuraPlaying),
  }
}

/** One handler per setting. Each reopens the microphone when listening; the hook reports a failure itself. */
export const settingsHandlers = (mic: MicrophoneSettings) => ({
  device: (id: string) => void mic.setDeviceId(id),
  echoCancellation: (on: boolean) => void mic.setEchoCancellation(on),
})
