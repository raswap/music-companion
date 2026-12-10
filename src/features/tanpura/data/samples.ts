import type { TanpuraSample, TanpuraSettings } from '../types'

/** Site base path, "/" in development and "/<repository>/" on GitHub Pages. */
export const SITE_BASE = import.meta.env.BASE_URL

/**
 * Recorded loops in public/tanpura/. `saHz` is the measured madhya Sa of each
 * recording, not the nominal note, so the pitch shift lands exactly on the
 * singer's Sa. Sources and licences are listed in public/tanpura/LICENSES.md.
 * With no entries the synthesized drone is used.
 */
export const TANPURA_SAMPLES: readonly TanpuraSample[] = [
  { url: `${SITE_BASE}tanpura/tanpura-cs3-sankalp.mp3`, saHz: 138.8, label: 'Acoustic tanpura (recorded in C#)', name: 'acousticCSharp' },
  { url: `${SITE_BASE}tanpura/tanpura-ds3-kaczinski.mp3`, saHz: 155.4, label: '8-string tambura (recorded in D#)', name: 'tamburaDSharp' },
  { url: `${SITE_BASE}tanpura/tanpura-e3-iluppai.mp3`, saHz: 161.9, label: 'Flat tanpura (recorded in E)', name: 'flatE' },
]

export const DEFAULT_TANPURA: TanpuraSettings = {
  firstString: 'P',
  volume: 0.7,
  brightness: 0,
  instrument: TANPURA_SAMPLES[0].url,
}
