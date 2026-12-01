// Experiment: how badly does tanpura bleed from the speakers break swara
// detection, and which detector-side fixes help?
//
//   node scripts/experiments/drone-bleed.mjs [tanpura file] [saHz]
//   SCENARIO=mismatch node scripts/experiments/drone-bleed.mjs   (harder acoustics, see below)
//   node scripts/experiments/drone-bleed.mjs --check   (CI: fail if accuracy regresses)
//
// Builds a synthetic sung phrase with exact ground-truth pitch (vibrato, meend,
// formants, breath noise) on the tanpura's Sa, passes the tanpura through a
// laptop-speaker-and-room model, mixes the two at several voice-to-drone
// ratios, and scores each method with standard melody-extraction metrics:
//   RPA  raw pitch accuracy: voiced frames whose estimate is within 50 cents
//   VR   voicing recall: voiced frames the method reports as voiced
//   VFA  voicing false alarm: silent frames where the method reports a pitch
//   OA   overall accuracy: frames that are right (pitch right or correctly silent)
// The tanpura file must be an MP3; it is decoded in-process, so no system
// tools are needed. Run from the repo root.
import fs from 'node:fs'
import { createRequire } from 'node:module'
import { MPEGDecoder } from 'mpg123-decoder'
import { PitchDetector } from 'pitchy'
const require = createRequire(import.meta.resolve('pitchy'))
const FFT = require('fft.js')

const SR = 48000
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const CHECK = process.argv.includes('--check')
const file = args[0] ?? 'public/tanpura/tanpura-cs3-sankalp.mp3'
const SA = Number(args[1] ?? 138.8)

// ---------- deterministic RNG ----------
let seed = 12345
const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296)
const randn = () => Math.sqrt(-2 * Math.log(rand() + 1e-12)) * Math.cos(2 * Math.PI * rand())

// ---------- signals ----------
/** Decode an MP3 to mono at SR. Linear resampling is ample: the analysis looks below 6 kHz. */
async function decode(path) {
  const decoder = new MPEGDecoder()
  await decoder.ready
  const { channelData, samplesDecoded, sampleRate } = decoder.decode(fs.readFileSync(path))
  decoder.free()
  if (!samplesDecoded) throw new Error(`could not decode ${path} as MP3`)
  const mono = new Float32Array(samplesDecoded)
  for (const channel of channelData) for (let i = 0; i < samplesDecoded; i++) mono[i] += channel[i] / channelData.length
  if (sampleRate === SR) return mono
  const out = new Float32Array(Math.floor((samplesDecoded * SR) / sampleRate))
  for (let i = 0; i < out.length; i++) {
    const x = (i * sampleRate) / SR
    const j = Math.floor(x)
    out[i] = mono[j] + (x - j) * ((mono[j + 1] ?? mono[j]) - mono[j])
  }
  return out
}
const rms = (x, a = 0, b = x.length) => { let s = 0; for (let i = a; i < b; i++) s += x[i] * x[i]; return Math.sqrt(s / Math.max(1, b - a)) }

/** Sung phrase in Yaman on SA. Returns { audio, f0 } with f0[n] = 0 when silent. */
function synthVoice(seconds) {
  const R = { 'N.': 15 / 16, S: 1, R: 9 / 8, G: 5 / 4, M: 45 / 32, P: 3 / 2, D: 5 / 3, N: 15 / 8, "S'": 2 }
  // [swara, seconds]; '-' is a breath
  const phrase = [
    ['-', 4.5], // calibration: singer silent while the drone plays
    ['S', 1.6], ['-', 0.5], ['N.', 0.7], ['R', 0.7], ['G', 1.4], ['-', 0.6],
    ['G', 0.5], ['M', 0.6], ['P', 1.5], ['-', 0.5], ['M', 0.5], ['G', 0.5], ['R', 0.6], ['S', 1.4], ['-', 0.8],
    ['G', 0.4], ['M', 0.4], ['D', 0.5], ['N', 0.9], ["S'", 1.6], ['-', 0.6],
    ["S'", 0.4], ['N', 0.4], ['D', 0.5], ['P', 1.2], ['-', 0.5], ['M', 0.4], ['G', 0.9], ['R', 0.5], ['S', 1.8], ['-', 1.0],
    ['P', 2.0], ['-', 0.7], ['S', 2.2], ['-', 1.0],
  ]
  const n = Math.floor(seconds * SR)
  const target = new Float32Array(n) // target f0, 0 = silence
  let t = 0
  outer: for (;;) {
    for (const [sw, dur] of phrase) {
      const len = Math.floor(dur * SR)
      const f = sw === '-' ? 0 : SA * R[sw]
      for (let i = 0; i < len; i++) { if (t >= n) break outer; target[t++] = f }
    }
  }
  // Smooth pitch transitions (meend) and add vibrato + drift; build amplitude envelope.
  const f0 = new Float32Array(n), amp = new Float32Array(n)
  let cur = 0, env = 0, drift = 0, held = 0
  const glide = Math.exp(-1 / (0.045 * SR))
  for (let i = 0; i < n; i++) {
    const tg = target[i]
    if (tg > 0) {
      cur = cur === 0 ? tg : tg + (cur - tg) * glide
      held = Math.abs(1200 * Math.log2(cur / tg)) < 20 ? held + 1 : 0
      drift += (randn() * 0.02 - drift * 0.00005)
      const vibDepth = Math.min(1, Math.max(0, (held / SR - 0.35) / 0.4)) * 14 // cents
      const cents = vibDepth * Math.sin(2 * Math.PI * 5.4 * i / SR) + Math.max(-6, Math.min(6, drift))
      f0[i] = cur * 2 ** (cents / 1200)
      env += (1 - env) * (1 - Math.exp(-1 / (0.05 * SR)))
    } else {
      env += (0 - env) * (1 - Math.exp(-1 / (0.07 * SR)))
      f0[i] = env > 0.05 && cur > 0 ? cur : 0
      if (env <= 0.05) cur = 0
    }
    amp[i] = env
  }
  // Additive synthesis with an /a/ formant envelope and a -6 dB/oct tilt.
  const formants = [[700, 110, 1.0], [1100, 120, 0.7], [2500, 160, 0.35], [3300, 200, 0.2]]
  const formantGain = (f) => formants.reduce((g, [fc, bw, a]) => g + a / Math.sqrt(1 + ((f - fc) / (bw / 2)) ** 2), 0.05)
  const audio = new Float32Array(n)
  const H = 40
  const phase = new Float64Array(H + 1)
  for (let i = 0; i < n; i++) {
    const f = f0[i]
    if (f <= 0) continue
    let s = 0
    for (let h = 1; h <= H; h++) {
      const fh = f * h
      if (fh > 6000) break
      phase[h] += 2 * Math.PI * fh / SR
      s += (formantGain(fh) / h) * Math.sin(phase[h])
    }
    audio[i] = amp[i] * (s + 0.02 * randn()) // a little breath noise
  }
  const truth = new Float32Array(n)
  for (let i = 0; i < n; i++) truth[i] = amp[i] > 0.3 && target[i] > 0 ? f0[i] : (amp[i] > 0.05 ? -1 : 0) // -1 = transition, not scored
  return { audio, truth }
}

/**
 * Laptop speaker + small room: optional soft clipping (speaker distortion),
 * 2nd-order high-pass at 180 Hz, sparse reflections, output latency.
 */
function speakerAndRoom(input, roomSeed = 4242, drive = 0) {
  seed = roomSeed
  let x = input
  if (drive > 0) {
    let peak = 0
    for (let i = 0; i < input.length; i++) peak = Math.max(peak, Math.abs(input[i]))
    const d = drive / peak
    x = Float32Array.from(input, (v) => Math.tanh(v * d) / d)
  }
  // high-pass biquad (RBJ)
  const w0 = 2 * Math.PI * 180 / SR, Q = 0.707, al = Math.sin(w0) / (2 * Q), c = Math.cos(w0)
  const b0 = (1 + c) / 2 / (1 + al), b1 = -(1 + c) / (1 + al), b2 = b0, a1 = -2 * c / (1 + al), a2 = (1 - al) / (1 + al)
  const y = new Float32Array(x.length)
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0
  for (let i = 0; i < x.length; i++) { const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v }
  // sparse impulse response: direct path + 28 reflections decaying over 250 ms, after 70 ms of output latency
  const taps = [[Math.floor(0.070 * SR), 1]]
  for (let k = 0; k < 28; k++) {
    const d = 0.003 + rand() * 0.25
    taps.push([Math.floor((0.070 + d) * SR), (rand() < 0.5 ? -1 : 1) * 0.5 * Math.exp(-d / 0.07)])
  }
  const out = new Float32Array(x.length)
  for (const [d, g] of taps) for (let i = d; i < x.length; i++) out[i] += g * y[i - d]
  return out
}

// ---------- spectral helpers ----------
const N = 4096, HOP = 1024
const fft = new FFT(N)
const hann = Float32Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N))
const spec = fft.createComplexArray(), buf = new Array(N)
function powerSpectrum(x, start, out) {
  for (let i = 0; i < N; i++) buf[i] = (x[start + i] ?? 0) * hann[i]
  fft.realTransform(spec, buf)
  for (let k = 0; k <= N / 2; k++) out[k] = spec[2 * k] ** 2 + spec[2 * k + 1] ** 2
  return out
}
// autocorrelation of the Hann window, to undo the taper in ACF-from-spectrum
const winAcf = (() => {
  const p = new Float64Array(N / 2 + 1)
  const ones = new Float32Array(N).fill(1)
  powerSpectrum(ones, 0, p)
  return acfFromPower(p)
})()
function acfFromPower(P) {
  const c = fft.createComplexArray(), o = fft.createComplexArray()
  for (let k = 0; k <= N / 2; k++) { c[2 * k] = P[k]; c[2 * k + 1] = 0 }
  for (let k = N / 2 + 1; k < N; k++) { c[2 * k] = P[N - k]; c[2 * k + 1] = 0 }
  fft.inverseTransform(o, c)
  const r = new Float64Array(N / 2)
  for (let t = 0; t < N / 2; t++) r[t] = o[2 * t]
  return r
}
/** McLeod-style peak picking on a normalised autocorrelation computed from a power spectrum. */
function pitchFromPower(P) {
  const r = acfFromPower(P)
  if (r[0] <= 0) return [0, 0]
  const nsdf = new Float64Array(N / 2)
  for (let t = 0; t < N / 2; t++) nsdf[t] = (r[t] / winAcf[t]) / (r[0] / winAcf[0])
  const minLag = Math.floor(SR / 1000), maxLag = Math.min(N / 2 - 2, Math.ceil(SR / 70))
  // key maxima between positive-going zero crossings
  const maxima = []
  let t = minLag
  while (t < maxLag && nsdf[t] > 0) t++ // skip the initial lobe
  while (t < maxLag) {
    while (t < maxLag && nsdf[t] <= 0) t++
    let best = -1, bestV = 0
    while (t < maxLag && nsdf[t] > 0) { if (nsdf[t] > bestV) { bestV = nsdf[t]; best = t } t++ }
    if (best > 0) maxima.push(best)
  }
  if (!maxima.length) return [0, 0]
  const top = Math.max(...maxima.map((m) => nsdf[m]))
  const pick = maxima.find((m) => nsdf[m] >= 0.9 * top)
  const a = nsdf[pick - 1], b = nsdf[pick], c = nsdf[pick + 1]
  const shift = 0.5 * (a - c) / (a - 2 * b + c || 1e-12)
  return [SR / (pick + shift), Math.min(1, b)]
}

// ---------- methods ----------
// Every method returns, per analysis frame, an estimated f0 in Hz or 0 for "no pitch".
const frameStarts = (len) => { const s = []; for (let i = 0; i + N <= len; i += HOP) s.push(i); return s }
const CAL_SECONDS = 4 // singer silent, drone playing

function baseline(mic, win) {
  const det = PitchDetector.forFloat32Array(win)
  return frameStarts(mic.length).map((s) => {
    const seg = mic.subarray(s + N - win, s + N) // most recent `win` samples of the frame
    if (rms(seg) < 0.005) return 0
    const [f, c] = det.findPitch(seg, SR)
    return c >= 0.85 && f >= 60 && f <= 1200 ? f : 0
  })
}

/** Baseline, but drop estimates on the drone's own strings unless the level clearly exceeds the calibrated bleed. */
function baselineStringGate(mic) {
  const calLevel = rms(mic, 0, CAL_SECONDS * SR)
  const det = PitchDetector.forFloat32Array(2048)
  const strings = [0.5, 0.75, 1, 1.5, 2, 3, 4].map((m) => SA * m)
  return frameStarts(mic.length).map((s) => {
    const seg = mic.subarray(s + N - 2048, s + N)
    const level = rms(seg)
    if (level < 0.005) return 0
    const [f, c] = det.findPitch(seg, SR)
    if (!(c >= 0.85 && f >= 60 && f <= 1200)) return 0
    const onString = strings.some((st) => Math.abs(1200 * Math.log2(f / st)) < 35)
    return onString && level < calLevel * 2 ? 0 : f // need +6 dB over bleed to trust a string pitch
  })
}

/** Spectral subtraction of a drone spectrum learned while the singer is silent, then ACF pitch. */
function staticSubtraction(mic, alpha = 2.5) {
  const starts = frameStarts(mic.length)
  const calFrames = starts.filter((s) => s + N <= CAL_SECONDS * SR)
  const D = new Float64Array(N / 2 + 1), P = new Float64Array(N / 2 + 1)
  for (const s of calFrames) { powerSpectrum(mic, s, P); for (let k = 0; k < D.length; k++) D[k] += P[k] / calFrames.length }
  const Dsum = D.reduce((a, b) => a + b, 0)
  const clean = new Float64Array(N / 2 + 1)
  return starts.map((s) => {
    powerSpectrum(mic, s, P)
    let residual = 0
    for (let k = 0; k < P.length; k++) { clean[k] = Math.max(P[k] - alpha * D[k], 0.002 * P[k]); residual += clean[k] }
    if (residual < 0.5 * Dsum) return 0 // nothing left above the drone: silent
    const [f, c] = pitchFromPower(clean)
    return c >= 0.5 && f >= 70 && f <= 1000 ? f : 0
  })
}

/**
 * Reference-aided subtraction: the app knows the exact signal it is playing.
 * Learn the per-bin power transfer from the played signal to the microphone
 * during calibration, then predict and subtract the bleed frame by frame.
 */
function referenceSubtraction(mic, ref, alpha = 2.0) {
  const starts = frameStarts(mic.length)
  // 1. delay between reference and mic from the calibration segment (envelope cross-correlation at 1 ms steps)
  const step = 48, calN = Math.floor(CAL_SECONDS * SR / step)
  const envOf = (x) => { const e = new Float32Array(calN); for (let i = 0; i < calN; i++) e[i] = rms(x, i * step, (i + 1) * step); return e }
  const em = envOf(mic), er = envOf(ref)
  let bestLag = 0, bestC = -Infinity
  for (let lag = 0; lag <= 400; lag++) { let c = 0; for (let i = lag; i < calN; i++) c += em[i] * er[i - lag]; c /= calN - lag; if (c > bestC) { bestC = c; bestLag = lag } }
  const delay = bestLag * step
  // 2. per-bin transfer |H|^2 = sum |M|^2 / sum |R|^2 over calibration frames
  const num = new Float64Array(N / 2 + 1), den = new Float64Array(N / 2 + 1)
  const P = new Float64Array(N / 2 + 1), Rp = new Float64Array(N / 2 + 1), prev = new Float64Array(N / 2 + 1)
  for (const s of starts) {
    if (s + N > CAL_SECONDS * SR) break
    if (s - delay < 0) continue
    powerSpectrum(mic, s, P); powerSpectrum(ref, s - delay, Rp)
    for (let k = 0; k < P.length; k++) { num[k] += P[k]; den[k] += Rp[k] }
  }
  const H2 = new Float64Array(N / 2 + 1)
  for (let k = 0; k < H2.length; k++) {
    // smooth over 5 bins so a spectral null in the calibration does not zero the estimate
    let a = 0, b = 0
    for (let j = Math.max(0, k - 2); j <= Math.min(N / 2, k + 2); j++) { a += num[j]; b += den[j] }
    H2[k] = a / (b + 1e-12)
  }
  const clean = new Float64Array(N / 2 + 1)
  prev.fill(0)
  return starts.map((s) => {
    powerSpectrum(mic, s, P)
    if (s - delay >= 0) powerSpectrum(ref, s - delay, Rp); else Rp.fill(0)
    let residual = 0, predicted = 0
    for (let k = 0; k < P.length; k++) {
      const pred = H2[k] * Math.max(Rp[k], 0.6 * prev[k]) // room decay smears energy into the next frame
      prev[k] = Math.max(Rp[k], 0.6 * prev[k])
      predicted += pred
      clean[k] = Math.max(P[k] - alpha * pred, 0.002 * P[k])
      residual += clean[k]
    }
    if (residual < 0.5 * predicted + 1e-9) return 0
    const [f, c] = pitchFromPower(clean)
    return c >= 0.5 && f >= 70 && f <= 1000 ? f : 0
  })
}

// ---------- scoring ----------
function score(est, truth, starts) {
  let voiced = 0, correct = 0, chroma = 0, recalled = 0, silent = 0, falseAlarm = 0, scored = 0, right = 0
  for (let i = 0; i < starts.length; i++) {
    const s = starts[i]
    if (s < CAL_SECONDS * SR) continue // calibration segment is not scored
    // truth at the centre of the most recent 2048 samples, where every method has support
    const t = truth[s + N - 1024]
    if (t < 0) continue // transitions are not scored
    scored++
    if (t > 0) {
      voiced++
      if (est[i] > 0) {
        recalled++
        const c = 1200 * Math.log2(est[i] / t)
        if (Math.abs(c) <= 50) { correct++; right++ }
        const folded = ((c % 1200) + 1800) % 1200 - 600
        if (Math.abs(folded) <= 50) chroma++
      }
    } else {
      silent++
      if (est[i] > 0) falseAlarm++; else right++
    }
  }
  const pct = (a, b) => (100 * a / Math.max(1, b))
  return { RPA: pct(correct, voiced), RCA: pct(chroma, voiced), VR: pct(recalled, voiced), VFA: pct(falseAlarm, silent), OA: pct(right, scored) }
}

// ---------- run ----------
const SECONDS = 44
const { audio: voice, truth } = synthVoice(SECONDS)
const tanpuraRaw = await decode(file)
const ref = new Float32Array(voice.length)
for (let i = 0; i < ref.length; i++) ref[i] = tanpuraRaw[i % tanpuraRaw.length]
// Default scenario: one fixed acoustic path. "mismatch": the speaker distorts
// (soft clipping at 3x drive) and the room response changes right after the
// calibration, as if the singer moved or the laptop lid was adjusted.
const scenario = process.env.SCENARIO ?? 'matched'
let bleed
if (scenario === 'mismatch') {
  const a = speakerAndRoom(ref, 4242, 3), b = speakerAndRoom(ref, 777, 3)
  bleed = new Float32Array(ref.length)
  const x0 = CAL_SECONDS * SR, x1 = x0 + 0.5 * SR
  for (let i = 0; i < bleed.length; i++) { const w = Math.min(1, Math.max(0, (i - x0) / (x1 - x0))); bleed[i] = (1 - w) * a[i] + w * b[i] }
} else bleed = speakerAndRoom(ref)

// reference levels: voice RMS over voiced samples, bleed RMS overall
let vs = 0, vn = 0
for (let i = 0; i < voice.length; i++) if (truth[i] > 0) { vs += voice[i] ** 2; vn++ }
const voiceRms = Math.sqrt(vs / vn), bleedRms = rms(bleed)
const voiceGain = 0.1 / voiceRms // voice at -20 dBFS RMS

const starts = frameStarts(voice.length)
const methods = {
  'current detector (2048)': (mic) => baseline(mic, 2048),
  'current detector (4096)': (mic) => baseline(mic, 4096),
  'current + string gate': (mic) => baselineStringGate(mic),
  'static subtraction': (mic) => staticSubtraction(mic),
  'reference subtraction': (mic, r) => referenceSubtraction(mic, r),
}
const VDRS = ['clean', 30, 20, 10, 5, 0, -5, -10]
const results = {}
for (const vdr of VDRS) {
  const g = vdr === 'clean' ? 0 : (0.1 / bleedRms) * 10 ** (-vdr / 20)
  const mic = new Float32Array(voice.length)
  seed = 999
  for (let i = 0; i < mic.length; i++) mic[i] = voiceGain * voice[i] + g * bleed[i] + 0.0005 * randn()
  for (const [name, fn] of Object.entries(methods)) (results[name] ??= {})[vdr] = score(fn(mic, ref), truth, starts)
}
const fmt = (v) => v.toFixed(0).padStart(3)
for (const metric of ['OA', 'RPA', 'VFA']) {
  console.log(`\n${metric} (%)  by voice-to-drone ratio at the microphone (dB)`)
  console.log('method'.padEnd(26) + VDRS.map((v) => String(v).padStart(6)).join(''))
  for (const [name, r] of Object.entries(results)) console.log(name.padEnd(26) + VDRS.map((v) => fmt(r[v][metric]).padStart(6)).join(''))
}
console.log(`\nscenario: ${scenario}`)
console.log(`tanpura: ${file}, Sa ${SA} Hz; frames ${N}/${HOP} @ ${SR} Hz; ${SECONDS}s phrase; first ${CAL_SECONDS}s used for calibration`)

// ---------- regression thresholds (CI) ----------
// Overall accuracy floors, a few points under the measured values, so a real
// regression fails the build while small numeric differences do not.
if (CHECK) {
  const floors = [
    ['current detector (2048)', 'clean', 97],
    ['current detector (2048)', 20, 80],
    ['reference subtraction', 10, 94],
    ['reference subtraction', 5, 92],
    ['reference subtraction', 0, 80],
  ]
  const ceilings = [['reference subtraction', 5, 5]] // false alarms in silence
  let failed = false
  console.log('\nchecks')
  for (const [name, vdr, min] of floors) {
    const got = results[name][vdr].OA
    const ok = got >= min
    failed ||= !ok
    console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${name} @ ${vdr}: overall accuracy ${got.toFixed(1)}% (floor ${min}%)`)
  }
  for (const [name, vdr, max] of ceilings) {
    const got = results[name][vdr].VFA
    const ok = got <= max
    failed ||= !ok
    console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${name} @ ${vdr}: false alarms ${got.toFixed(1)}% (ceiling ${max}%)`)
  }
  process.exit(failed ? 1 : 0)
}
