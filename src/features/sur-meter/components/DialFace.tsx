import { useId } from 'react'
import { cn } from '@/components'
import { METER_STATE, type MeterState } from '../constants/meter'
import { CENTRE, FACE_RADIUS, RING_RADIUS, VIEW_SIZE, ringArc } from '../helpers/dial-geometry'
import { IN_TUNE_ZONE_DEGREES } from '../helpers/meter'

interface Props {
  state: MeterState
  /** Needle rotation in degrees; null for no needle. */
  needle: number | null
}

const RING_WIDTH = 28
/** How far the needle's outer edge is from the centre. */
const NEEDLE_REACH = RING_RADIUS + 18
const SHADOW_OFFSET = 8
const ZONE = ringArc(-IN_TUNE_ZONE_DEGREES, IN_TUNE_ZONE_DEGREES)

interface Look {
  face: string
  ticks: string
  /** Colour of the in-tune zone; null when the zone is not drawn. */
  zone: string | null
}
const QUIET: Look = { face: 'fill-card', ticks: 'stroke-input', zone: 'stroke-input' }
const SINGING: Look = { face: 'fill-primary', ticks: 'stroke-input', zone: 'stroke-in-tune' }
const LOOK: Record<MeterState, Look> = {
  [METER_STATE.PAUSED]: QUIET,
  [METER_STATE.SILENT]: QUIET,
  [METER_STATE.IN_TUNE]: SINGING,
  [METER_STATE.SLIGHTLY_OFF]: SINGING,
  [METER_STATE.OFF]: SINGING,
  [METER_STATE.OUT_OF_RAGA]: { face: 'fill-out-of-raga-subtle', ticks: 'stroke-out-of-raga', zone: null },
}

/** The stretch of ring between the in-tune zone and a needle that is outside it. */
function strayArc(needle: number | null): string | null {
  if (needle === null || Math.abs(needle) <= IN_TUNE_ZONE_DEGREES) return null
  return needle > 0 ? ringArc(IN_TUNE_ZONE_DEGREES, needle) : ringArc(needle, -IN_TUNE_ZONE_DEGREES)
}

/** The drawing behind the swara: face, ring, in-tune zone and needle. */
export function DialFace({ state, needle }: Props) {
  const patternId = useId()
  const { x, y } = CENTRE
  const inTune = state === METER_STATE.IN_TUNE
  const { face, ticks, zone } = LOOK[state]
  const stray = strayArc(needle)
  const circle = { cx: x, cy: y, fill: 'none' }

  return (
    <svg aria-hidden="true" viewBox={`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`} className="absolute inset-0 size-full">
      <defs>
        <pattern id={patternId} width="44" height="44" patternUnits="userSpaceOnUse">
          <path d="M22 2 42 22 22 42 2 22Z" fill="none" strokeWidth="2" className="stroke-primary-foreground/10" />
        </pattern>
      </defs>
      <circle cx={x + SHADOW_OFFSET} cy={y + SHADOW_OFFSET} r={FACE_RADIUS} className="fill-shadow" />
      <circle cx={x} cy={y} r={FACE_RADIUS} className={cn('transition-colors duration-base', face)} />
      <circle cx={x} cy={y} r={FACE_RADIUS} fill={`url(#${patternId})`} />
      <circle {...circle} r={RING_RADIUS} strokeWidth={RING_WIDTH} className="stroke-muted" />
      <circle
        {...circle}
        r={RING_RADIUS}
        strokeWidth={RING_WIDTH}
        strokeDasharray="3 29.42"
        data-part="ticks"
        className={cn('origin-center transform-fill', ticks, state !== METER_STATE.PAUSED && 'animate-turn motion-reduce:animate-none')}
      />
      {zone && (
        <path d={ZONE} fill="none" strokeWidth={inTune ? RING_WIDTH : 6} strokeDasharray={inTune ? undefined : '10 8'} className={zone} />
      )}
      {stray && <path d={stray} fill="none" strokeWidth={RING_WIDTH} className="stroke-slightly-off" />}
      {needle !== null && (
        <g data-part="needle" style={{ rotate: `${needle}deg` }} className="origin-center transition-transform duration-fast ease-standard transform-fill">
          {/* An unseen circle gives the group a box centred on the dial, so it turns about the centre. */}
          <circle {...circle} r={NEEDLE_REACH} />
          <path
            d={`M${x} ${y - NEEDLE_REACH + 60}L${x - 20} ${y - NEEDLE_REACH}H${x + 20}Z`}
            strokeWidth="4"
            className="fill-secondary stroke-primary-foreground"
          />
        </g>
      )}
    </svg>
  )
}
