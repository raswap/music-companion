import { Stack, Text, cn } from '@/components'
import { SWARA_BY_ID } from '@/domain'
import { SWARA_MARK } from '@/helpers/swara-mark'
import { ARROW, LADDER_BLOCK, type Arrow, type LadderBlockState } from '../constants/ladder'
import { describeLadder, type LadderBlock, type LadderInput } from '../helpers/ladder'

const ARROW_GLYPH: Record<Arrow, string> = {
  [ARROW.UP]: '↑',
  [ARROW.DOWN]: '↓',
}

const LOOK: Record<LadderBlockState, string> = {
  [LADDER_BLOCK.REST]: 'bg-card text-card-foreground',
  [LADDER_BLOCK.IN_TUNE]: 'z-sticky animate-lit bg-primary text-primary-foreground shadow-md motion-reduce:animate-none md:-me-6',
  [LADDER_BLOCK.OFF_PITCH]: 'border-thick border-slightly-off bg-card text-slightly-off',
  [LADDER_BLOCK.VARJIT]: 'border-thick border-dashed border-out-of-raga bg-background text-out-of-raga',
  [LADDER_BLOCK.USE_INSTEAD]: 'bg-primary text-primary-foreground',
}
/** The two Sa blocks mark the tonic while they rest. */
const TONIC_AT_REST = 'border-thick border-secondary bg-background text-secondary'

/** The states in which a block is the swara being sung. */
const SUNG: readonly LadderBlockState[] = [LADDER_BLOCK.IN_TUNE, LADDER_BLOCK.OFF_PITCH, LADDER_BLOCK.VARJIT]

function Block({ block: { swara, state, arrow } }: { block: LadderBlock }) {
  const tonicAtRest = swara.id === SWARA_BY_ID.S.id && state === LADDER_BLOCK.REST
  return (
    <Stack
      role="listitem"
      data-state={state}
      aria-current={SUNG.includes(state) ? 'true' : undefined}
      className={cn('relative h-control-lg min-w-0 flex-1 items-center justify-center md:flex-none', tonicAtRest ? TONIC_AT_REST : LOOK[state])}
    >
      <Text data-part="swara" className={cn('font-display text-sm text-inherit md:text-2xl', state === LADDER_BLOCK.VARJIT && 'line-through')}>
        {swara.label}
      </Text>
      <Text data-part="devanagari" data-form={swara.form} className={cn('text-xs text-inherit', SWARA_MARK[swara.form])}>
        {swara.devanagari}
      </Text>
      {state === LADDER_BLOCK.VARJIT && (
        <Text data-part="note" className="absolute top-full text-xs md:start-1 md:top-0">
          varjit
        </Text>
      )}
      {arrow && (
        <Text
          data-part="arrow"
          aria-hidden="true"
          // Above the block on a row, in its corner on a column. On a row, "towards the swara
          // to use" is sideways, so that arrow is turned to point along the row.
          className={cn(
            'absolute inset-x-0 bottom-full text-center font-bold text-foreground md:inset-x-auto md:end-1 md:top-0 md:bottom-auto md:text-inherit',
            state === LADDER_BLOCK.USE_INSTEAD && 'rotate-90 md:rotate-0',
          )}
        >
          {ARROW_GLYPH[arrow]}
        </Text>
      )}
    </Stack>
  )
}

/** The raga as a scale: its swaras from Sa to upper Sa, marked for what is being sung. */
export function SargamLadder(props: LadderInput) {
  return (
    <Stack role="list" aria-label="Sargam ladder" className="w-full flex-row gap-1 md:w-32 md:flex-col-reverse">
      {describeLadder(props).map((block) => (
        <Block key={block.key} block={block} />
      ))}
    </Stack>
  )
}
