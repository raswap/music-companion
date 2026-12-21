import { clamp } from 'es-toolkit'

/**
 * The part of the pitch axis the tape shows, and how it is moving.
 * Specified in docs/specs/pitch-tape.md, AC8 to AC14. All pitches are in cents from Sa.
 */
export interface TapeWindow {
  /** The pitch at the middle of the tape. */
  centre: number
  /** How fast the middle is moving, in cents a second. */
  velocity: number
  /** Where the middle is going. */
  target: number
  /** How long the voice has sounded without a break, in seconds. */
  held: number
}

/** How much of the pitch axis is in view: about an octave and a half. */
export const WINDOW_SPAN = 1700
/** The window never shows beyond ati-mandra Sa or ati-taar Sa. */
export const WINDOW_LIMITS = { bottom: -2400, top: 2400 }
/** Mandra Dha to taar Re. */
export const START_WINDOW: TapeWindow = { centre: 550, velocity: 0, target: 550, held: 0 }

/** While a reading is within this many cents of the middle, the window stays put: the middle half. */
const STILL_REACH = WINDOW_SPAN / 4
/** A reading must be held this long, in seconds, before the window follows it. */
const HOLD = 0.15
/** How stiff the glide is, in radians a second: a move of the window's height settles in about 0.8 s. */
const STIFFNESS = 10
/** With reduced motion, the window jumps when a held reading comes this close to its top or bottom. */
const JUMP_MARGIN = 150

const NEAREST_CENTRE = WINDOW_LIMITS.bottom + WINDOW_SPAN / 2
const FARTHEST_CENTRE = WINDOW_LIMITS.top - WINDOW_SPAN / 2

/** The pitches at the window's bottom and top edges. */
export const windowEdges = ({ centre }: TapeWindow) => ({ bottom: centre - WINDOW_SPAN / 2, top: centre + WINDOW_SPAN / 2 })

/** Where the middle should be so that a reading sits at the edge of the middle half, or where it was if the reading is inside it. */
const targetFor = (target: number, cents: number) => clamp(clamp(target, cents - STILL_REACH, cents + STILL_REACH), NEAREST_CENTRE, FARTHEST_CENTRE)

/**
 * A critically damped spring, solved exactly for the time that passed: it settles as fast as it can
 * without going past its target, and moves the same however the time is cut into frames.
 */
function glide(window: TapeWindow, seconds: number): Pick<TapeWindow, 'centre' | 'velocity'> {
  const away = window.centre - window.target
  const push = window.velocity + STIFFNESS * away
  const decay = Math.exp(-STIFFNESS * seconds)
  return {
    centre: window.target + (away + push * seconds) * decay,
    velocity: (window.velocity - STIFFNESS * push * seconds) * decay,
  }
}

/** With reduced motion: half the window's height towards a held reading near an edge, in one step, or nothing. */
function jump(centre: number, cents: number): number {
  const reach = WINDOW_SPAN / 2 - JUMP_MARGIN
  if (Math.abs(cents - centre) <= reach) return centre
  return clamp(centre + Math.sign(cents - centre) * (WINDOW_SPAN / 2), NEAREST_CENTRE, FARTHEST_CENTRE)
}

/**
 * The window one frame later, given the newest reading (null in a silence), the seconds since the
 * last frame, and whether the singer asked for reduced motion.
 */
export function followWindow(window: TapeWindow, cents: number | null, seconds: number, reducedMotion: boolean): TapeWindow {
  const held = cents === null ? 0 : window.held + seconds
  const follows = cents !== null && held >= HOLD
  if (reducedMotion) {
    const centre = follows ? jump(window.centre, cents) : window.centre
    return { centre, velocity: 0, target: centre, held }
  }
  // The hold is reached at the end of this frame, so the glide to a new place starts then and not at the frame's start:
  // otherwise it would start up to a frame early, earlier at 60 frames a second than at 120.
  const target = follows ? targetFor(window.target, cents) : window.target
  return { ...glide(window, seconds), target, held }
}
