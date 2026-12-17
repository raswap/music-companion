import { describe, expect, it, vi } from 'vitest'
import type { MicrophoneDevice } from '@/services/microphone'
import { describeSettings, settingsHandlers, type MicrophoneSettings } from './settings-view'

const BUILT_IN: MicrophoneDevice = { deviceId: 'built-in', label: 'MacBook Pro Microphone' }
const USB: MicrophoneDevice = { deviceId: 'usb', label: 'USB Audio' }

const MIC: MicrophoneSettings = {
  devices: [BUILT_IN, USB],
  deviceId: '',
  activeDevice: null,
  listening: false,
  echoCancellation: true,
  activeEchoCancellation: null,
  setDeviceId: async () => {},
  setEchoCancellation: async () => {},
}
const view = (changes: Partial<MicrophoneSettings>, tanpuraPlaying = false) => describeSettings({ ...MIC, ...changes }, tanpuraPlaying)

describe('describeSettings', () => {
  it('AC8: "Browser default" comes first, then the devices the browser offers, by their own names', () => {
    expect(view({}).browserDefault).toEqual({ message: 'browserDefault', device: '' })
    expect(view({}).devices).toEqual([BUILT_IN, USB])
  })

  it('AC8: while listening on the default, the first choice names the device in use', () => {
    expect(view({ listening: true, activeDevice: 'MacBook Pro Microphone' }).browserDefault).toEqual({
      message: 'browserDefaultNamed',
      device: 'MacBook Pro Microphone',
    })
  })

  it('AC8: the first choice names no device when a device was chosen, when not listening, or when the browser gave no name', () => {
    expect(view({ deviceId: 'usb', listening: true, activeDevice: 'USB Audio' }).browserDefault.message).toBe('browserDefault')
    expect(view({ activeDevice: 'MacBook Pro Microphone' }).browserDefault.message).toBe('browserDefault')
    expect(view({ listening: true, activeDevice: '' }).browserDefault.message).toBe('browserDefault')
  })

  it('AC8: the chosen device is chosen; "Browser default" is the empty value', () => {
    expect(view({ deviceId: 'usb' }).chosen).toBe('usb')
    expect(view({}).chosen).toBe('')
  })

  it('AC10: a saved device the browser no longer offers shows as "Browser default", and names the device in use', () => {
    const gone = view({ deviceId: 'unplugged', listening: true, activeDevice: 'MacBook Pro Microphone' })
    expect(gone.chosen).toBe('')
    expect(gone.browserDefault).toEqual({ message: 'browserDefaultNamed', device: 'MacBook Pro Microphone' })
  })

  it('AC9: until the browser gives device names, the line says so and the nameless devices are not offered', () => {
    expect(view({ devices: [] }).namesMissing).toBe(true)
    const nameless = view({ devices: [{ deviceId: '', label: '' }] })
    expect(nameless.namesMissing).toBe(true)
    expect(nameless.devices).toEqual([])
    expect(view({}).namesMissing).toBe(false)
  })

  it('AC12: on, the line says the browser will try', () => {
    expect(view({}).echo).toBe('echoOn')
    expect(view({ listening: true, activeEchoCancellation: true }).echo).toBe('echoOn')
  })

  it('AC12: on but refused by the device while listening, the line says so', () => {
    expect(view({ listening: true, activeEchoCancellation: false }).echo).toBe('echoRefused')
  })

  it('AC12: off, the line recommends headphones, and says why when the tanpura is playing', () => {
    expect(view({ echoCancellation: false }).echo).toBe('echoOff')
    expect(view({ echoCancellation: false }, true).echo).toBe('echoOffTanpura')
    expect(view({ echoCancellation: false, listening: true, activeEchoCancellation: false }).echo).toBe('echoOff')
  })
})

describe('settingsHandlers', () => {
  it('AC10, AC11: hand the chosen device and the switch on to the listening hook', () => {
    const setDeviceId = vi.fn(async () => {})
    const setEchoCancellation = vi.fn(async () => {})
    const handle = settingsHandlers({ ...MIC, setDeviceId, setEchoCancellation })
    handle.device('usb')
    handle.echoCancellation(false)
    expect(setDeviceId).toHaveBeenCalledWith('usb')
    expect(setEchoCancellation).toHaveBeenCalledWith(false)
  })
})
