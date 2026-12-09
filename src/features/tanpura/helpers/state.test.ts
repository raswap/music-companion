import { describe, expect, it } from 'vitest'
import { TANPURA_STATE } from '../constants/tanpura'
import { isPlaying, stateOfVoice } from './state'

describe('stateOfVoice', () => {
  it('AC2: once the recording has loaded and sounds, the state is the recording', () => {
    expect(stateOfVoice('sample')).toBe(TANPURA_STATE.RECORDING)
  })

  it('AC3: the synthesized drone has a state of its own', () => {
    expect(stateOfVoice('synth')).toBe(TANPURA_STATE.SYNTHESIZED)
  })

  it('AC2: with no voice sounding the tanpura is stopped', () => {
    expect(stateOfVoice(null)).toBe(TANPURA_STATE.STOPPED)
  })
})

describe('isPlaying', () => {
  it('AC1: the drone plays in the recording and synthesized states only', () => {
    const playing = Object.values(TANPURA_STATE).filter(isPlaying)
    expect(playing).toEqual([TANPURA_STATE.RECORDING, TANPURA_STATE.SYNTHESIZED])
  })
})
