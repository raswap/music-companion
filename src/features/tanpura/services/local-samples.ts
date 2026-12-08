import { SITE_BASE } from '../data/samples'
import type { TanpuraSample } from '../types'

/** Optional, gitignored manifest written by scripts/fetch-local-tanpura.mjs. */
const LOCAL_MANIFEST_URL = `${SITE_BASE}tanpura/local/manifest.json`

/**
 * Development-only recordings, if scripts/fetch-local-tanpura.mjs has run.
 * Time: O(n) in the manifest's entries, after one network request. Space: O(n).
 */
export async function loadLocalSamples(): Promise<TanpuraSample[]> {
  // The playground is a development aid; production builds never look for it.
  if (!import.meta.env.DEV) return []
  try {
    const res = await fetch(LOCAL_MANIFEST_URL, { cache: 'no-store' })
    if (!res.ok) return []
    const list = (await res.json()) as TanpuraSample[]
    if (!Array.isArray(list)) return []
    return list
      .filter((s) => typeof s.url === 'string' && s.saHz > 0)
      // Manifest urls are written from the site root; re-root them under the base path.
      .map((s) => ({ ...s, url: s.url.startsWith('/') ? SITE_BASE + s.url.slice(1) : s.url }))
  } catch {
    return []
  }
}
