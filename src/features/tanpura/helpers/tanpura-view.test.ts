import { describe, expect, it, vi } from 'vitest'
import { TANPURA_STATE } from '../constants/tanpura'
import { DEFAULT_TANPURA, TANPURA_SAMPLES } from '../data/samples'
import { FIRST_STRING_CHOICES, chosenRecording, describeTanpura, settingSetters } from './tanpura-view'

const sample = { label: 'Acoustic', name: 'acousticCSharp' as const, shiftSemitones: -4 }

describe('describeTanpura', () => {
  it('AC1: the button is named for what it will do', () => {
    const button = (state: keyof typeof TANPURA_STATE) => describeTanpura(state, null, null).button
    expect([button('STOPPED'), button('RECORDING'), button('SYNTHESIZED'), button('FAILED')]).toEqual(['play', 'stop', 'stop', 'play'])
  })

  it('AC2: while loading the button says so and nothing plays yet', () => {
    expect(describeTanpura(TANPURA_STATE.LOADING, null, null)).toMatchObject({ button: 'loading', loading: true, playing: false })
  })

  it('AC14: a recording that plays is named, with how far it is shifted', () => {
    const view = describeTanpura(TANPURA_STATE.RECORDING, sample, null)
    expect(view.recording).toEqual({ name: 'acousticCSharp', label: 'Acoustic', shift: { message: 'downSemitones', semitones: 4 } })
    expect(view.playing).toBe(true)
  })

  it('AC14: no recording is named unless one plays', () => {
    expect(describeTanpura(TANPURA_STATE.LOADING, sample, null).recording).toBeNull()
    expect(describeTanpura(TANPURA_STATE.STOPPED, sample, null).recording).toBeNull()
  })

  it('AC3: the synthesized drone is told apart from a recording', () => {
    expect(describeTanpura(TANPURA_STATE.SYNTHESIZED, null, null)).toMatchObject({ synthesized: true, playing: true, recording: null })
  })

  it('AC4: a drone that could not start says so, with the browser\'s words when it gave any', () => {
    expect(describeTanpura(TANPURA_STATE.FAILED, null, 'NotAllowedError').failure).toEqual({ message: 'couldNotStartBecause', reason: 'NotAllowedError' })
    expect(describeTanpura(TANPURA_STATE.FAILED, null, null).failure).toEqual({ message: 'couldNotStart', reason: '' })
    expect(describeTanpura(TANPURA_STATE.STOPPED, null, 'left over').failure).toBeNull()
  })
})

describe('the settings', () => {
  it('AC11: the first string is one of Pa, Ma and Ni', () => {
    expect(FIRST_STRING_CHOICES.map((choice) => choice.id)).toEqual(['P', 'm', 'N'])
    expect(FIRST_STRING_CHOICES.map((choice) => choice.swara.label)).toEqual(['Pa', 'Ma', 'Ni'])
  })

  it('AC13: a saved recording that is no longer on the list shows as "auto"', () => {
    expect(chosenRecording(TANPURA_SAMPLES[1].url, TANPURA_SAMPLES)).toBe(TANPURA_SAMPLES[1].url)
    expect(chosenRecording('/tanpura/removed.mp3', TANPURA_SAMPLES)).toBe('auto')
  })

  it('AC5: each control changes its own setting and leaves the others', () => {
    const onChange = vi.fn()
    const set = settingSetters(DEFAULT_TANPURA, onChange)
    set.firstString('m')
    set.volume(0.2)
    set.brightness(-6)
    set.instrument('auto')
    expect(onChange.mock.calls.map(([settings]) => settings)).toEqual([
      { ...DEFAULT_TANPURA, firstString: 'm' },
      { ...DEFAULT_TANPURA, volume: 0.2 },
      { ...DEFAULT_TANPURA, brightness: -6 },
      { ...DEFAULT_TANPURA, instrument: 'auto' },
    ])
  })
})
