import { describe, expect, it, vi } from 'vitest'
import { MIC_PROBLEM } from '@/constants'
import { MicrophoneError, listMicrophones, microphoneProblem } from './mic'

const refusal = (name: string, message = '') => new DOMException(message, name)

describe('microphoneProblem (microphone spec, AC1)', () => {
  it('AC1: a refusal by the singer or by the browser\'s settings is "blocked"', () => {
    expect(microphoneProblem(refusal('NotAllowedError')).kind).toBe(MIC_PROBLEM.BLOCKED)
    expect(microphoneProblem(refusal('SecurityError')).kind).toBe(MIC_PROBLEM.BLOCKED)
  })

  it('AC1: no device, or none that meets what was asked for, is "not found"', () => {
    expect(microphoneProblem(refusal('NotFoundError')).kind).toBe(MIC_PROBLEM.NOT_FOUND)
    expect(microphoneProblem(refusal('OverconstrainedError')).kind).toBe(MIC_PROBLEM.NOT_FOUND)
  })

  it('AC1: a device that cannot be read is "in use"', () => {
    expect(microphoneProblem(refusal('NotReadableError')).kind).toBe(MIC_PROBLEM.IN_USE)
  })

  it('AC1: a problem the service raised itself keeps its cause', () => {
    expect(microphoneProblem(new MicrophoneError(MIC_PROBLEM.NOT_SECURE))).toEqual({ kind: MIC_PROBLEM.NOT_SECURE, reason: '' })
    expect(microphoneProblem(new MicrophoneError(MIC_PROBLEM.CANNOT_CAPTURE)).kind).toBe(MIC_PROBLEM.CANNOT_CAPTURE)
  })

  it('AC1: anything else is "other", with the browser\'s own words as the reason', () => {
    expect(microphoneProblem(refusal('AbortError', 'Starting failed'))).toEqual({ kind: MIC_PROBLEM.OTHER, reason: 'Starting failed' })
    expect(microphoneProblem(new Error('The AudioContext was closed'))).toEqual({ kind: MIC_PROBLEM.OTHER, reason: 'The AudioContext was closed' })
    expect(microphoneProblem('just a string')).toEqual({ kind: MIC_PROBLEM.OTHER, reason: 'just a string' })
  })

  it('AC1: a cause we recognise carries no reason to show: our own message says it', () => {
    expect(microphoneProblem(refusal('NotAllowedError', 'Permission denied')).reason).toBe('')
  })
})

describe('listMicrophones (microphone spec, AC9 and AC15)', () => {
  it('AC9, AC15: lists the inputs with their names as the browser gives them, and invents none while it gives none', async () => {
    const devices = [
      { kind: 'audioinput', deviceId: '', label: '' },
      { kind: 'videoinput', deviceId: 'camera', label: 'FaceTime HD Camera' },
      { kind: 'audioinput', deviceId: 'usb', label: 'USB Audio' },
    ]
    vi.stubGlobal('navigator', { mediaDevices: { enumerateDevices: async () => devices } })
    expect(await listMicrophones()).toEqual([
      { deviceId: '', label: '' },
      { deviceId: 'usb', label: 'USB Audio' },
    ])
    vi.unstubAllGlobals()
  })
})
