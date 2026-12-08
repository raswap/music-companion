import { describe, expect, it } from 'vitest'
import { IN_TUNE_ZONE_DEGREES } from './meter'
import { CENTRE, RING_RADIUS, ringArc, strayArc } from './dial-geometry'

/** The numbers in an SVG path, in order. */
const numbers = (path: string) => [...path.matchAll(/-?\d+(?:\.\d+)?/g)].map((match) => Number(match[0]))

describe('ringArc', () => {
  it('AC11: the in-tune zone is an arc on the ring, the same distance either side of straight up', () => {
    const [startX, startY, radiusX, radiusY, , , sweep, endX, endY] = numbers(ringArc(-IN_TUNE_ZONE_DEGREES, IN_TUNE_ZONE_DEGREES))
    expect([radiusX, radiusY]).toEqual([RING_RADIUS, RING_RADIUS])
    expect(sweep).toBe(1) // clockwise, left to right over the top
    expect(startY).toBeCloseTo(endY, 1)
    expect(CENTRE.x - startX).toBeCloseTo(endX - CENTRE.x, 1)
    // Each end is on the ring, IN_TUNE_ZONE_DEGREES away from the top.
    const angle = (Math.atan2(endX - CENTRE.x, CENTRE.y - endY) * 180) / Math.PI
    expect(angle).toBeCloseTo(IN_TUNE_ZONE_DEGREES, 1)
    expect(Math.hypot(endX - CENTRE.x, endY - CENTRE.y)).toBeCloseTo(RING_RADIUS, 1)
  })

  it('AC10: zero degrees is straight up and a quarter turn is level with the centre', () => {
    const [, , , , , , , topX, topY] = numbers(ringArc(-90, 0))
    expect(topX).toBeCloseTo(CENTRE.x, 1)
    expect(topY).toBeCloseTo(CENTRE.y - RING_RADIUS, 1)
    const [leftX, leftY] = numbers(ringArc(-90, 0))
    expect(leftX).toBeCloseTo(CENTRE.x - RING_RADIUS, 1)
    expect(leftY).toBeCloseTo(CENTRE.y, 1)
  })
})

describe('strayArc', () => {
  it('AC21: fills the ring from the in-tune zone to a needle outside it, on the needle\'s side', () => {
    expect(strayArc(63)).toBe(ringArc(IN_TUNE_ZONE_DEGREES, 63))
    expect(strayArc(-63)).toBe(ringArc(-63, -IN_TUNE_ZONE_DEGREES))
  })

  it('AC21: draws nothing with the needle inside the zone, on its edge, or absent', () => {
    expect([0, 5, -5, IN_TUNE_ZONE_DEGREES, -IN_TUNE_ZONE_DEGREES, null].map(strayArc)).toEqual([null, null, null, null, null, null])
  })
})
