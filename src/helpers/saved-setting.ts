/**
 * Small settings saved in the browser's localStorage.
 *
 * Storage can be missing or refuse access (private windows, blocked site
 * data), so neither function ever throws: a read returns null and a write is
 * dropped, and the setting simply lasts for the current page load.
 */

export function readSetting(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function writeSetting(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Storage unavailable: nothing to do, the caller keeps its in-memory value.
  }
}
