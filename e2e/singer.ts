/**
 * Deterministic "singer" for the browser tests: a harmonic tone with light
 * vibrato that walks up the shuddh scale with tivra Ma (the Yaman aroha),
 * rests, then holds shuddh Ma, tivra Ma and Ga. Chromium plays this file as
 * its microphone, looping, so the tests need no audio hardware.
 */
import fs from 'node:fs'
import path from 'node:path'

export const SINGER_SA_HZ = 138.59 // C#3, the app's default Sa
/** Written by global-setup.ts, played by Chromium as the microphone. Gitignored. */
export const SINGER_WAV = path.resolve(import.meta.dirname, '.fixtures/singer.wav')
export const SINGER_SECONDS = 17.6

const RATIOS: Record<string, number> = {
  S: 1, R: 9 / 8, G: 5 / 4, m: 4 / 3, M: 45 / 32, P: 3 / 2, D: 5 / 3, N: 15 / 8, "S'": 2,
}
const SEQUENCE: ReadonlyArray<[string, number]> = [
  ['S', 1.6], ['R', 1.2], ['G', 1.2], ['M', 1.2], ['P', 1.4], ['D', 1.2], ['N', 1.2], ["S'", 1.6],
  ['-', 0.6], ['G', 1.2], ['m', 2.2], ['M', 1.4], ['G', 1.6],
]

export function writeSingerWav(file: string, sampleRate = 48000): void {
  const samples: number[] = []
  let phase = 0
  for (const [note, seconds] of SEQUENCE) {
    const n = Math.floor(seconds * sampleRate)
    if (note === '-') {
      for (let i = 0; i < n; i++) samples.push(0)
      continue
    }
    const f0 = SINGER_SA_HZ * RATIOS[note]
    for (let i = 0; i < n; i++) {
      const t = i / sampleRate
      const f = f0 * 2 ** ((6 * Math.sin(2 * Math.PI * 5.5 * t)) / 1200) // ±6 cents vibrato
      phase += (2 * Math.PI * f) / sampleRate
      let s = 0
      for (const [h, a] of [[1, 1], [2, 0.5], [3, 0.3], [4, 0.15], [5, 0.1]]) s += a * Math.sin(h * phase)
      const envelope = Math.min(1, i / (0.05 * sampleRate), (n - i) / (0.08 * sampleRate))
      samples.push(0.35 * envelope * s)
    }
  }
  const data = Buffer.alloc(samples.length * 2)
  samples.forEach((v, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), i * 2))
  const header = Buffer.alloc(44)
  header.write('RIFF', 0)
  header.writeUInt32LE(36 + data.length, 4)
  header.write('WAVEfmt ', 8)
  header.writeUInt32LE(16, 16)
  header.writeUInt16LE(1, 20) // PCM
  header.writeUInt16LE(1, 22) // mono
  header.writeUInt32LE(sampleRate, 24)
  header.writeUInt32LE(sampleRate * 2, 28)
  header.writeUInt16LE(2, 32)
  header.writeUInt16LE(16, 34)
  header.write('data', 36)
  header.writeUInt32LE(data.length, 40)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, Buffer.concat([header, data]))
}
