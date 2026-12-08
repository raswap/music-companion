import { Stack, Text, cn } from '@/components'
import { SWARA_BY_ID } from '@/domain'
import { SWARA_MARK } from '@/helpers/swara-mark'
import { useMessages } from '@/hooks/useMessages'
import { LADDER_BLOCK, type LadderBlockState } from '../constants/ladder'
import { ARROW_GLYPH, describeLadder, isSungState, type LadderBlock, type LadderInput } from '../helpers/ladder'

const LOOK: Record<LadderBlockState, string> = {
  [LADDER_BLOCK.REST]: 'bg-card text-card-foreground',
  [LADDER_BLOCK.IN_TUNE]: 'z-sticky animate-lit bg-primary text-primary-foreground shadow-md motion-reduce:animate-none md:-me-6',
  [LADDER_BLOCK.OFF_PITCH]: 'border-thick border-slightly-off bg-card text-slightly-off',
  [LADDER_BLOCK.VARJIT]: 'border-thick border-dashed border-out-of-raga bg-background text-out-of-raga',
  [LADDER_BLOCK.USE_INSTEAD]: 'bg-primary text-primary-foreground',
}
/** The two Sa blocks mark the tonic while they rest. */
const TONIC_AT_REST = 'border-thick border-secondary bg-background text-secondary'

/** One swara of the ladder. `varjitNote` is the word shown on a varjit block, in the language in use. */
function Block({ block: { swara, state, arrow }, varjitNote }: { block: LadderBlock; varjitNote: string }) {
  const tonicAtRest = swara.id === SWARA_BY_ID.S.id && state === LADDER_BLOCK.REST
  return (
    <Stack
      role="listitem"
      data-state={state}
      aria-current={isSungState(state) ? 'true' : undefined}
      className={cn('relative h-control-lg min-w-0 flex-1 items-center justify-center md:flex-none', tonicAtRest ? TONIC_AT_REST : LOOK[state])}
    >
      <Text data-part="swara" className={cn('font-display text-sm text-inherit md:text-2xl', state === LADDER_BLOCK.VARJIT && 'line-through')}>
        {swara.label}
      </Text>
      <Text data-part="devanagari" lang="hi" data-form={swara.form} className={cn('text-xs text-inherit', SWARA_MARK[swara.form])}>
        {swara.devanagari}
      </Text>
      {state === LADDER_BLOCK.VARJIT && (
        <Text data-part="note" className="absolute top-full text-xs md:start-1 md:top-0">
          {varjitNote}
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
  const say = useMessages('sargamLadder')
  return (
    <Stack role="list" aria-label={say('label')} className="w-full flex-row gap-1 md:w-32 md:flex-col-reverse">
      {describeLadder(props).map((block) => (
        <Block key={block.key} block={block} varjitNote={say('varjit')} />
      ))}
    </Stack>
  )
}
