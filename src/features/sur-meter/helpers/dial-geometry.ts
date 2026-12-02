/** The dial is drawn in a square of this many user units. */
export const VIEW_SIZE = 600
export const CENTRE = { x: 300, y: 300 }
export const FACE_RADIUS = 244
/** The ring that carries the ticks, the in-tune zone and the needle. */
export const RING_RADIUS = 258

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
