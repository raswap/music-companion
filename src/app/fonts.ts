/** One letter from each script the interface is written in. */
const SCRIPTS = 'Aअ'

/**
 * Fetches the fonts for both scripts, in every weight the theme declares,
 * as the app starts. A browser otherwise fetches a font file only when a
 * script or a weight first appears on screen, so the first switch to Hindi
 * would wait on the network and fail offline (i18n spec, AC17).
 * Time: O(f) in the font faces the theme declares. Space: O(1).
 */
export function loadFonts(): void {
  document.fonts.forEach((face) => void document.fonts.load(`${face.style} ${face.weight} 1em ${face.family}`, SCRIPTS))
}
