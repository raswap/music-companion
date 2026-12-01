import { SINGER_WAV, writeSingerWav } from './singer.ts'

/** Generate the fake-microphone recording before any browser starts. */
export default function globalSetup(): void {
  writeSingerWav(SINGER_WAV)
}
