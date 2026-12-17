import { MIC_PROBLEM, type MicProblem } from '@/constants'
import type { CaptureMessage, CaptureProcessorOptions } from './worklets/capture-processor'
// `?worker&url` makes Vite compile the TypeScript worklet to a standalone ES
// module and hand back its URL, in both dev and production builds.
import captureProcessorUrl from './worklets/capture-processor.ts?worker&url'

export type FrameHandler = (frame: Float32Array, sampleRate: number, time: number) => void

export interface MicrophoneOptions extends CaptureProcessorOptions {
  /** Pass through to getUserMedia. Defaults disable browser DSP, which distorts pitch. */
  constraints?: MediaTrackConstraints
  /** Specific input device. Omit for the browser default. */
  deviceId?: string
  /**
   * Browser acoustic echo cancellation. It subtracts what this page is
   * playing (the tanpura) from the microphone signal, so the detector hears
   * the singer rather than the drone coming back from the speakers. Costs a
   * little pitch accuracy; turn it off when practising with headphones.
   */
  echoCancellation?: boolean
}

export interface MicrophoneDevice {
  deviceId: string
  label: string
}

/**
 * Input devices the browser offers, named as the browser names them. Names
 * are empty until the page has been granted microphone access at least
 * once, so call this after a successful `start()` or on a `devicechange`
 * event. A nameless device is the settings' to handle, not given a name here.
 * Time: O(d) in the machine's media devices. Space: O(d).
 */
export async function listMicrophones(): Promise<MicrophoneDevice[]> {
  if (!navigator.mediaDevices?.enumerateDevices) return []
  const devices = await navigator.mediaDevices.enumerateDevices()
  return devices
    .filter((d) => d.kind === 'audioinput')
    .map((d) => ({ deviceId: d.deviceId, label: d.label }))
}

const DEFAULT_OPTIONS: MicrophoneOptions = {
  frameSize: 2048,
  hopSize: 512,
  constraints: {
    echoCancellation: false,
    noiseSuppression: false,
    autoGainControl: false,
    channelCount: 1,
  },
}

/** Why the microphone could not be opened, and the browser's own words where we have no message of our own. */
export interface MicrophoneProblem {
  kind: MicProblem
  /** What the browser said. Empty for a cause we recognise: the interface has its own message for those. */
  reason: string
}

/** Thrown when the microphone cannot be opened. It carries the cause, not a sentence: the interface finds the words. */
export class MicrophoneError extends Error {
  readonly problem: MicProblem

  constructor(problem: MicProblem, reason = '') {
    super(reason)
    this.name = 'MicrophoneError'
    this.problem = problem
  }
}

/** The cause behind each name a browser gives a refused getUserMedia. */
const PROBLEM_BY_NAME: Record<string, MicProblem> = {
  NotAllowedError: MIC_PROBLEM.BLOCKED,
  SecurityError: MIC_PROBLEM.BLOCKED,
  NotFoundError: MIC_PROBLEM.NOT_FOUND,
  OverconstrainedError: MIC_PROBLEM.NOT_FOUND,
  NotReadableError: MIC_PROBLEM.IN_USE,
}

/** What went wrong, from whatever was thrown while the microphone was being opened. */
export function microphoneProblem(err: unknown): MicrophoneProblem {
  if (err instanceof MicrophoneError) return { kind: err.problem, reason: err.message }
  const known = err instanceof DOMException ? PROBLEM_BY_NAME[err.name] : undefined
  if (known) return { kind: known, reason: '' }
  return { kind: MIC_PROBLEM.OTHER, reason: err instanceof Error ? err.message : String(err) }
}

/** Whether the browser refused because the device asked for is not there. */
const deviceGone = (err: unknown) => err instanceof DOMException && err.name === 'OverconstrainedError'

/**
 * Opens the microphone with these settings. When a device was asked for
 * and the browser no longer has it, asks again for the browser's default,
 * which is what the settings show for a device that is gone
 * (docs/specs/microphone.md, AC10). Any other refusal is passed on.
 */
export async function requestAudio(
  audio: MediaTrackConstraints,
  request = (constraints: MediaStreamConstraints) => navigator.mediaDevices.getUserMedia(constraints),
): Promise<MediaStream> {
  const { deviceId, ...anyDevice } = audio
  try {
    return await request({ audio, video: false })
  } catch (err) {
    if (!deviceId || !deviceGone(err)) throw err
    return request({ audio: anyDevice, video: false })
  }
}

/**
 * Opens the microphone and streams analysis frames via an AudioWorklet.
 * No audio is sent anywhere; the worklet output is muted and used only to
 * keep the node alive in the graph.
 */
export class MicrophoneInput {
  private stream: MediaStream | null = null
  private source: MediaStreamAudioSourceNode | null = null
  private worklet: AudioWorkletNode | null = null
  private sink: GainNode | null = null
  /** Label of the device actually opened, once started. */
  activeLabel: string | null = null
  /** Whether the browser reports echo cancellation active on the open track. */
  activeEchoCancellation: boolean | null = null
  private static moduleLoaded = new WeakSet<AudioContext>()
  private readonly ctx: AudioContext
  private readonly options: MicrophoneOptions

  constructor(ctx: AudioContext, options: MicrophoneOptions = DEFAULT_OPTIONS) {
    this.ctx = ctx
    this.options = options
  }

  get running(): boolean {
    return this.worklet !== null
  }

  async start(onFrame: FrameHandler): Promise<void> {
    if (this.worklet) return

    if (typeof window !== 'undefined' && !window.isSecureContext) throw new MicrophoneError(MIC_PROBLEM.NOT_SECURE)
    if (!this.ctx.audioWorklet) throw new MicrophoneError(MIC_PROBLEM.CANNOT_CAPTURE)

    if (!MicrophoneInput.moduleLoaded.has(this.ctx)) {
      await this.ctx.audioWorklet.addModule(captureProcessorUrl)
      MicrophoneInput.moduleLoaded.add(this.ctx)
    }

    const audio: MediaTrackConstraints = { ...DEFAULT_OPTIONS.constraints, ...this.options.constraints }
    if (this.options.deviceId) audio.deviceId = { exact: this.options.deviceId }
    if (this.options.echoCancellation !== undefined) audio.echoCancellation = this.options.echoCancellation
    try {
      this.stream = await requestAudio(audio)
    } catch (err) {
      const { kind, reason } = microphoneProblem(err)
      throw new MicrophoneError(kind, reason)
    }
    const track = this.stream.getAudioTracks()[0]
    this.activeLabel = track?.label ?? null
    const aec = track?.getSettings().echoCancellation
    this.activeEchoCancellation = typeof aec === 'boolean' ? aec : null

    this.source = this.ctx.createMediaStreamSource(this.stream)
    this.worklet = new AudioWorkletNode(this.ctx, 'capture-processor', {
      numberOfInputs: 1,
      numberOfOutputs: 1,
      channelCount: 1,
      processorOptions: {
        frameSize: this.options.frameSize,
        hopSize: this.options.hopSize,
      } satisfies CaptureProcessorOptions,
    })
    this.worklet.port.onmessage = (event: MessageEvent<CaptureMessage>) => {
      const msg = event.data
      if (msg.type === 'frame') onFrame(msg.frame, msg.sampleRate, msg.time)
    }

    // Muted sink so the worklet is pulled by the graph without feedback.
    this.sink = this.ctx.createGain()
    this.sink.gain.value = 0
    this.source.connect(this.worklet)
    this.worklet.connect(this.sink)
    this.sink.connect(this.ctx.destination)
  }

  /** Time: O(t) in the stream's tracks, normally one. Space: O(1). */
  stop(): void {
    this.worklet?.port.close()
    this.worklet?.disconnect()
    this.source?.disconnect()
    this.sink?.disconnect()
    this.stream?.getTracks().forEach((t) => t.stop())
    this.activeLabel = null
    this.activeEchoCancellation = null
    this.worklet = null
    this.source = null
    this.sink = null
    this.stream = null
  }
}
