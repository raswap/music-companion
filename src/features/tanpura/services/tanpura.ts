/**
 * Tanpura drone.
 *
 * Two playback paths:
 *  1. Sample mode: a recorded loop is played with a short equal-power crossfade
 *     between consecutive repetitions so there is no audible seam. The sample
 *     is pitch-shifted via playbackRate from its recorded Sa to the target Sa.
 *  2. Synth mode (fallback when no sample is available): four plucked strings
 *     are approximated with harmonic-rich periodic waves and staggered
 *     pluck envelopes. It is clearly artificial but good enough to practise with.
 */

import { playbackRateFor } from '../helpers/playback'
import type { FirstString, TanpuraOptions, Voice } from '../types'
import { SampleLoop } from './sample-loop'
import { SynthDrone } from './synth-drone'

/** Ratio of the first (leftmost) string relative to madhya Sa; all are mandra. */
const FIRST_STRING_RATIO: Record<FirstString, number> = {
  P: 3 / 4, // mandra Pa
  m: 2 / 3, // mandra Ma
  N: 15 / 16, // mandra Ni
}

export class Tanpura {
  private master: GainNode
  private tone: BiquadFilterNode
  private voice: Voice | null = null
  private options: TanpuraOptions | null = null
  /** Incremented on every start/stop so a stale async start cannot add a second voice. */
  private generation = 0
  /** True from start() until stop(), including while a sample is still loading. */
  private active = false
  private readonly ctx: AudioContext

  constructor(ctx: AudioContext) {
    this.ctx = ctx
    this.master = ctx.createGain()
    this.master.gain.value = 0
    this.tone = ctx.createBiquadFilter()
    this.tone.type = 'highshelf'
    this.tone.frequency.value = 2500
    this.tone.gain.value = 0
    this.master.connect(this.tone)
    this.tone.connect(ctx.destination)
  }

  setBrightness(db: number): void {
    if (this.options) this.options.brightness = db
    this.tone.gain.setTargetAtTime(db, this.ctx.currentTime, 0.05)
  }

  get playing(): boolean {
    return this.voice !== null
  }

  get mode(): 'sample' | 'synth' | null {
    return this.voice?.kind ?? null
  }

  async start(options: TanpuraOptions): Promise<void> {
    this.stop()
    const generation = ++this.generation
    this.active = true
    this.options = options

    let voice: Voice | null = null
    if (options.sample) {
      try {
        const buffer = await loadAudioBuffer(this.ctx, options.sample.url)
        // A newer start() or stop() happened while the sample was loading.
        if (generation !== this.generation) return
        voice = new SampleLoop(
          this.ctx,
          buffer,
          playbackRateFor(options.saHz, options.sample.saHz),
          options.crossfadeSeconds ?? 0.4,
        )
      } catch (err) {
        console.warn('Tanpura sample failed to load, falling back to synth', err)
      }
    }
    voice ??= new SynthDrone(this.ctx, options.saHz, FIRST_STRING_RATIO[options.firstString])

    voice.output.connect(this.master)
    voice.start()
    this.voice = voice
    this.setBrightness(options.brightness ?? 0)
    this.fadeTo(options.volume, 0.5)
  }

  stop(): void {
    this.generation++
    this.active = false
    if (!this.voice) return
    const voice = this.voice
    this.voice = null
    this.fadeTo(0, 0.3)
    setTimeout(() => {
      voice.stop()
      voice.output.disconnect()
    }, 350)
  }

  setVolume(volume: number): void {
    if (this.options) this.options.volume = volume
    if (this.voice) this.fadeTo(volume, 0.05)
  }

  /** Changing Sa or the first string requires restarting the voice. */
  async update(patch: Partial<TanpuraOptions>): Promise<void> {
    if (!this.options) return
    const next = { ...this.options, ...patch }
    const needsRestart =
      next.saHz !== this.options.saHz ||
      next.firstString !== this.options.firstString ||
      next.sample?.url !== this.options.sample?.url
    this.options = next
    if (needsRestart && this.active) await this.start(next)
    else {
      this.setVolume(next.volume)
      this.setBrightness(next.brightness ?? 0)
    }
  }

  private fadeTo(value: number, seconds: number): void {
    const now = this.ctx.currentTime
    this.master.gain.cancelScheduledValues(now)
    this.master.gain.setValueAtTime(this.master.gain.value, now)
    this.master.gain.linearRampToValueAtTime(value, now + seconds)
  }
}

async function loadAudioBuffer(ctx: AudioContext, url: string): Promise<AudioBuffer> {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`HTTP ${response.status} loading ${url}`)
  const data = await response.arrayBuffer()
  return ctx.decodeAudioData(data)
}
