import { useId } from 'react'
import { cn } from '@/components'
import { METER_STATE, type MeterState } from '../constants/meter'
import {
  CENTRE,
  FACE_RADIUS,
  IN_TUNE_ZONE,
  NEEDLE_PATH,
  NEEDLE_REACH,
  RING_RADIUS,
  RING_WIDTH,
  SHADOW_CENTRE,
  VIEW_SIZE,
  strayArc,
} from '../helpers/dial-geometry'

interface Props {
  state: MeterState
  /** Needle rotation in degrees; null for no needle. */
  needle: number | null
}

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
      <circle cx={SHADOW_CENTRE.x} cy={SHADOW_CENTRE.y} r={FACE_RADIUS} className="fill-shadow" />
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
        <path d={IN_TUNE_ZONE} fill="none" strokeWidth={inTune ? RING_WIDTH : 6} strokeDasharray={inTune ? undefined : '10 8'} className={zone} />
      )}
      {stray && <path d={stray} fill="none" strokeWidth={RING_WIDTH} className="stroke-slightly-off" />}
      {needle !== null && (
        <g data-part="needle" style={{ rotate: `${needle}deg` }} className="origin-center transform-fill">
          {/* An unseen circle gives the group a box centred on the dial, so it turns about the centre. */}
          <circle {...circle} r={NEEDLE_REACH} />
          <path d={NEEDLE_PATH} strokeWidth="4" className="fill-secondary stroke-primary-foreground" />
        </g>
      )}
    </svg>
  )
}
