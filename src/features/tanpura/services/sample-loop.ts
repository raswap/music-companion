import type { Voice } from '../types'

/** Loops an AudioBuffer with equal-power crossfades between repetitions. */
export class SampleLoop implements Voice {
  readonly kind = 'sample'
  readonly output: GainNode
  private timer: number | null = null
  private nextStart = 0
  private active: Array<{ source: AudioBufferSourceNode; gain: GainNode; end: number }> = []
  private readonly ctx: AudioContext
  private readonly buffer: AudioBuffer
  private readonly playbackRate: number
  private readonly crossfade: number

  constructor(ctx: AudioContext, buffer: AudioBuffer, playbackRate: number, crossfade: number) {
    this.ctx = ctx
    this.buffer = buffer
    this.playbackRate = playbackRate
    this.crossfade = crossfade
    this.output = ctx.createGain()
  }

  start(): void {
    this.nextStart = this.ctx.currentTime + 0.05
    this.schedule()
    this.timer = window.setInterval(() => this.schedule(), 250)
  }

  /** Time: O(a) in the sources still scheduled. Space: O(1). */
  stop(): void {
    if (this.timer !== null) window.clearInterval(this.timer)
    this.timer = null
    for (const { source } of this.active) {
      try {
        source.stop()
      } catch {
        /* already stopped */
      }
    }
    this.active = []
  }

  /**
   * Keep roughly one second of audio scheduled ahead of the clock.
   * Time: O(k + a): k loops started to fill the lookahead, usually none or one, and a sources
   * still scheduled. Space: O(a) for the list that replaces the old one.
   */
  private schedule(): void {
    const lookahead = 1.0
    const duration = this.buffer.duration / this.playbackRate
    while (this.nextStart < this.ctx.currentTime + lookahead) {
      this.playOnce(this.nextStart, duration)
      this.nextStart += duration - this.crossfade
    }
    this.active = this.active.filter((a) => a.end > this.ctx.currentTime)
  }

  private playOnce(at: number, duration: number): void {
    const source = this.ctx.createBufferSource()
    source.buffer = this.buffer
    source.playbackRate.value = this.playbackRate

    const gain = this.ctx.createGain()
    const fade = Math.min(this.crossfade, duration / 2)
    gain.gain.setValueAtTime(0, at)
    gain.gain.linearRampToValueAtTime(1, at + fade)
    gain.gain.setValueAtTime(1, at + duration - fade)
    gain.gain.linearRampToValueAtTime(0, at + duration)

    source.connect(gain)
    gain.connect(this.output)
    source.start(at)
    source.stop(at + duration)
    source.onended = () => {
      source.disconnect()
      gain.disconnect()
    }
    this.active.push({ source, gain, end: at + duration })
  }
}
