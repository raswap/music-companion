import { IN_TUNE_ZONE_DEGREES } from './meter'

/** The dial is drawn in a square of this many user units. */
export const VIEW_SIZE = 600
export const CENTRE = { x: 300, y: 300 }
export const FACE_RADIUS = 244
/** The ring that carries the ticks, the in-tune zone and the needle. */
export const RING_RADIUS = 258
export const RING_WIDTH = 28
/** How far the needle's outer edge is from the centre. */
export const NEEDLE_REACH = RING_RADIUS + 18
/** Centre of the face's hard shadow: down and to the right of the face. */
export const SHADOW_CENTRE = { x: CENTRE.x + 8, y: CENTRE.y + 8 }
/** The needle pointing straight up: a triangle from the ring in towards the centre. */
export const NEEDLE_PATH = `M${CENTRE.x} ${CENTRE.y - NEEDLE_REACH + 60}L${CENTRE.x - 20} ${CENTRE.y - NEEDLE_REACH}H${CENTRE.x + 20}Z`

function ringPoint(degrees: number): string {
  const radians = (degrees * Math.PI) / 180
  const x = CENTRE.x + RING_RADIUS * Math.sin(radians)
  const y = CENTRE.y - RING_RADIUS * Math.cos(radians)
  return `${x.toFixed(1)} ${y.toFixed(1)}`
}

/** SVG path of the ring between two angles, measured clockwise from straight up. */
export function ringArc(fromDegrees: number, toDegrees: number): string {
  const largeArc = toDegrees - fromDegrees > 180 ? 1 : 0
  return `M ${ringPoint(fromDegrees)} A ${RING_RADIUS} ${RING_RADIUS} 0 ${largeArc} 1 ${ringPoint(toDegrees)}`
}

/** The in-tune zone: the ring either side of straight up, as far as the in-tune threshold. */
export const IN_TUNE_ZONE = ringArc(-IN_TUNE_ZONE_DEGREES, IN_TUNE_ZONE_DEGREES)

/** The stretch of ring between the in-tune zone and a needle that is outside it. */
export function strayArc(needle: number | null): string | null {
  if (needle === null || Math.abs(needle) <= IN_TUNE_ZONE_DEGREES) return null
  return needle > 0 ? ringArc(IN_TUNE_ZONE_DEGREES, needle) : ringArc(needle, -IN_TUNE_ZONE_DEGREES)
}
