import type { MessageName } from '@/services/i18n'
import type { Saptak, SwaraId } from './swaras'

/** The name of a message in the `music` group of the locale files. */
export type MusicMessage = MessageName<'music'>

/** The message that names each swara in full: "komal Re", "tivra Ma". */
export const SWARA_NAME: Record<SwaraId, MusicMessage> = {
  S: 'sa',
  r: 'komalRe',
  R: 're',
  g: 'komalGa',
  G: 'ga',
  m: 'ma',
  M: 'tivraMa',
  P: 'pa',
  d: 'komalDha',
  D: 'dha',
  n: 'komalNi',
  N: 'ni',
}

/** The message that names each saptak. */
export const SAPTAK_NAME: Record<Saptak, MusicMessage> = {
  'ati-mandra': 'atiMandra',
  mandra: 'mandra',
  madhya: 'madhya',
  taar: 'taar',
  'ati-taar': 'atiTaar',
}
