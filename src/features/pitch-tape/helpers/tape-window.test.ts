import { describe, expect, it } from 'vitest'
import { START_WINDOW, WINDOW_LIMITS, WINDOW_SPAN, followWindow, windowEdges, type TapeWindow } from './tape-window'

/**
 * The window after singing `cents` (null for silence) for `seconds`, one frame at a time at `fps`, and every place it passed.
 * Time: O(f) in the frames. Space: O(f).
 */
function sing(from: TapeWindow, cents: number | null, seconds: number, fps = 60, reducedMotion = false) {
  const frames = Math.round(seconds * fps)
  const places: number[] = []
  const window = Array.from({ length: frames }).reduce<TapeWindow>((current) => {
    const next = followWindow(current, cents, 1 / fps, reducedMotion)
    places.push(next.centre)
    return next
  }, from)
  return { window, places }
}

/** The edges of the middle half of a window, in cents. */
const middleHalf = (window: TapeWindow) => ({ top: window.centre + WINDOW_SPAN / 4, bottom: window.centre - WINDOW_SPAN / 4 })

describe('followWindow: the window follows the voice (pitch tape spec)', () => {
  it('AC2, AC8: before any reading the window is 1700 cents tall, from mandra Dha to taar Re', () => {
    expect(windowEdges(START_WINDOW)).toEqual({ bottom: -300, top: 1400 })
    expect(WINDOW_SPAN).toBe(1700)
  })

  it('AC9: a reading in the middle half does not move the window', () => {
    const inside = middleHalf(START_WINDOW).top - 10
    expect(sing(START_WINDOW, inside, 2).window.centre).toBe(START_WINDOW.centre)
  })

  it('AC10: a reading held for 150 ms beyond the middle half moves the window just far enough to bring it to its edge', () => {
    const mandraSa = -1200
    const { window } = sing(START_WINDOW, mandraSa, 2)
    expect(middleHalf(window).bottom).toBeCloseTo(mandraSa, 0)
  })

  it('AC10: a reading held for less than 150 ms never moves the window, so a glitch or an octave error does not', () => {
    const glitch = sing(START_WINDOW, -1200, 0.1)
    const after = sing(glitch.window, null, 2)
    expect(after.window.centre).toBe(START_WINDOW.centre)
    expect(after.places.every((place) => place === START_WINDOW.centre)).toBe(true)
  })

  it('AC11: for a move of its own height it comes within 5 cents of its new place within 0.9 seconds', () => {
    const far = START_WINDOW.centre - WINDOW_SPAN - WINDOW_SPAN / 4
    const target = sing(START_WINDOW, far, 3).window.centre
    const soon = sing(START_WINDOW, far, 0.15 + 0.9).window.centre
    expect(Math.abs(soon - target)).toBeLessThanOrEqual(5)
  })

  it('AC11: it never goes past its new place: every step moves towards it', () => {
    const { places } = sing(START_WINDOW, -1200, 2)
    const target = places[places.length - 1]
    expect(places.every((place) => place >= target - 0.001)).toBe(true)
    expect(places.every((place, index) => index === 0 || place <= places[index - 1])).toBe(true)
  })

  it('AC11: it moves the same at 60 and at 120 frames a second', () => {
    const at60 = sing(START_WINDOW, -1200, 0.5, 60).window.centre
    const at120 = sing(START_WINDOW, -1200, 0.5, 120).window.centre
    expect(Math.abs(at60 - at120)).toBeLessThanOrEqual(0.01)
    const settled60 = sing(START_WINDOW, -1200, 2, 60).window.centre
    const settled120 = sing(START_WINDOW, -1200, 2, 120).window.centre
    expect(Math.abs(settled60 - settled120)).toBeLessThanOrEqual(0.01)
  })

  it('AC12: it never shows below ati-mandra Sa or above ati-taar Sa', () => {
    const low = sing(START_WINDOW, -4000, 4).window
    expect(windowEdges(low).bottom).toBeCloseTo(WINDOW_LIMITS.bottom, 0)
    const high = sing(START_WINDOW, 4000, 4).window
    expect(windowEdges(high).top).toBeCloseTo(WINDOW_LIMITS.top, 0)
    expect(WINDOW_LIMITS).toEqual({ bottom: -2400, top: 2400 })
  })

  it('AC13: in a silence the window stays where it is', () => {
    const moved = sing(START_WINDOW, -1200, 2).window
    expect(sing(moved, null, 5).window.centre).toBeCloseTo(moved.centre, 3)
  })

  it('AC14: with reduced motion it does not glide: it jumps by half its height in one step, only near its edge', () => {
    const nearBottom = windowEdges(START_WINDOW).bottom + 100
    const { places } = sing(START_WINDOW, nearBottom, 0.5, 60, true)
    const moves = places.filter((place, index) => place !== (index === 0 ? START_WINDOW.centre : places[index - 1]))
    expect(moves).toEqual([START_WINDOW.centre - WINDOW_SPAN / 2])
  })

  it('AC14: with reduced motion a reading away from the edges does not move the window', () => {
    const awayFromEdges = windowEdges(START_WINDOW).bottom + 300
    expect(sing(START_WINDOW, awayFromEdges, 1, 60, true).window.centre).toBe(START_WINDOW.centre)
  })
})
