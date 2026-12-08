import type { Voice } from '../types'

/** Synthesized stand-in for a tanpura: four strings, staggered plucks. */
export class SynthDrone implements Voice {
  readonly kind = 'synth'
  readonly output: GainNode
  private oscillators: OscillatorNode[] = []
  private envelopes: GainNode[] = []
  private timer: number | null = null
  private wave: PeriodicWave
  private readonly ctx: AudioContext
  private readonly saHz: number
  private readonly firstStringRatio: number

  constructor(ctx: AudioContext, saHz: number, firstStringRatio: number) {
    this.ctx = ctx
    this.saHz = saHz
    this.firstStringRatio = firstStringRatio
    this.output = ctx.createGain()
    this.output.gain.value = 0.25
    this.wave = SynthDrone.makeStringWave(ctx)
  }

  /** Time: O(h) in the harmonics, a fixed 24. Space: O(h). */
  private static makeStringWave(ctx: AudioContext): PeriodicWave {
    const harmonics = 24
    const real = new Float32Array(harmonics + 1)
    const imag = new Float32Array(harmonics + 1)
    for (let n = 1; n <= harmonics; n++) {
      // Bright, slowly decaying spectrum approximating the jawari buzz.
      imag[n] = 1 / n ** 1.2
    }
    return ctx.createPeriodicWave(real, imag, { disableNormalization: false })
  }

  /** Time: O(s) in the strings, a fixed four. Space: O(s) audio nodes, kept until `stop`. */
  start(): void {
    // Strings in playing order: first string, Sa, Sa (jodi), Sa kharaj (mandra).
    const freqs = [this.saHz * this.firstStringRatio, this.saHz, this.saHz * 1.002, this.saHz / 2]
    const lowpass = this.ctx.createBiquadFilter()
    lowpass.type = 'lowpass'
    lowpass.frequency.value = Math.min(6000, this.saHz * 24)
    lowpass.Q.value = 0.5
    lowpass.connect(this.output)

    for (const f of freqs) {
      const osc = this.ctx.createOscillator()
      osc.setPeriodicWave(this.wave)
      osc.frequency.value = f
      const env = this.ctx.createGain()
      env.gain.value = 0
      osc.connect(env)
      env.connect(lowpass)
      osc.start()
      this.oscillators.push(osc)
      this.envelopes.push(env)
    }

    this.pluckCycle()
    this.timer = window.setInterval(() => this.pluckCycle(), 4000)
  }

  /**
   * One pass across the four strings, roughly a second apart, with long sustain.
   * Time: O(s) in the strings. Space: O(1).
   */
  private pluckCycle(): void {
    const now = this.ctx.currentTime
    this.envelopes.forEach((env, i) => {
      const t = now + i * 1.0 + 0.02
      env.gain.cancelScheduledValues(t)
      env.gain.setValueAtTime(env.gain.value, t)
      env.gain.linearRampToValueAtTime(1, t + 0.02)
      env.gain.setTargetAtTime(0.35, t + 0.05, 1.2)
    })
  }

  /** Time: O(s) in the strings. Space: O(1). */
  stop(): void {
    if (this.timer !== null) window.clearInterval(this.timer)
    this.timer = null
    for (const osc of this.oscillators) {
      try {
        osc.stop()
      } catch {
        /* already stopped */
      }
      osc.disconnect()
    }
    this.oscillators = []
    this.envelopes = []
  }
}
