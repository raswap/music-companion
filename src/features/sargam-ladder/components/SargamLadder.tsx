import { Stack, Text, cn } from '@/components'
import { SWARA_BY_ID } from '@/domain'
import { SWARA_MARK } from '@/helpers/swara-mark'
import { useMessages } from '@/hooks/useMessages'
import { LADDER_BLOCK, type LadderBlockState } from '../constants/ladder'
import { ARROW_GLYPH, describeLadder, isSungState, type LadderBlock, type LadderInput } from '../helpers/ladder'

/** A border is always there, clear when it is not shown, so a block's content never shifts when one appears. */
const LOOK: Record<LadderBlockState, string> = {
  [LADDER_BLOCK.REST]: 'border-transparent bg-card text-card-foreground',
  // From md up the lit block reaches out over the strip. The reach is drawn after the block, not added to its box.
  [LADDER_BLOCK.IN_TUNE]:
    'z-sticky animate-lit border-transparent bg-primary text-primary-foreground shadow-md motion-reduce:animate-none md:after:absolute md:after:inset-y-0 md:after:start-full md:after:w-6 md:after:bg-primary',
  [LADDER_BLOCK.OFF_PITCH]: 'border-slightly-off bg-card text-slightly-off',
  [LADDER_BLOCK.VARJIT]: 'border-dashed border-out-of-raga bg-background text-out-of-raga',
  [LADDER_BLOCK.USE_INSTEAD]: 'border-transparent bg-primary text-primary-foreground',
}
/** The two Sa blocks mark the tonic while they rest. */
const TONIC_AT_REST = 'border-secondary bg-background text-secondary'

/**
 * The ladder is one grid, so nothing in it moves (docs/specs/stable-layout.md).
 * On a phone: sixteen half-columns, the raga's blocks two wide in the first
 * row and the strip for a varjit block in the second. From md up: sixteen
 * half-rows, the blocks two high in the first column, the lower Sa at the
 * bottom, and the strip in the second column.
 */
const LADDER = 'grid w-full grid-cols-16 gap-1 md:w-64 md:grid-cols-2 md:grid-rows-16 md:gap-x-2'
/** Where each of the raga's blocks sits, by its place from the lower Sa. */
const OWN_PLACE = [
  'col-start-1 md:row-start-15',
  'col-start-3 md:row-start-13',
  'col-start-5 md:row-start-11',
  'col-start-7 md:row-start-9',
  'col-start-9 md:row-start-7',
  'col-start-11 md:row-start-5',
  'col-start-13 md:row-start-3',
  'col-start-15 md:row-start-1',
]
const OWN_BLOCK = 'row-start-1 h-control-lg md:col-start-1'
/** Where a varjit block sits in the strip, by the gap it is beside: across the line between two of the raga's blocks. */
const STRIP_PLACE = [
  'col-start-1 md:row-start-15',
  'col-start-2 md:row-start-14',
  'col-start-4 md:row-start-12',
  'col-start-6 md:row-start-10',
  'col-start-8 md:row-start-8',
  'col-start-10 md:row-start-6',
  'col-start-12 md:row-start-4',
  'col-start-14 md:row-start-2',
  'col-start-15 md:row-start-1',
]
const STRIP_BLOCK = 'row-start-2 h-control-sm md:col-start-2 md:h-control-lg'
/**
 * The strip itself: always there, so the ladder is the same size with or without a varjit block.
 * From md it is drawn as a quiet rail, so the ladder reads as one column beside the dial.
 */
const STRIP = 'col-span-full row-start-2 h-control-sm md:col-span-1 md:col-start-2 md:row-span-full md:row-start-1 md:h-auto md:bg-card/50'

/** One swara of the ladder. `varjitNote` is the word shown on a varjit block, in the language in use. */
function Block({ block: { key, swara, state, arrow, place }, varjitNote }: { block: LadderBlock; varjitNote: string }) {
  const tonicAtRest = swara.id === SWARA_BY_ID.S.id && state === LADDER_BLOCK.REST
  const varjit = state === LADDER_BLOCK.VARJIT
  return (
    <Stack
      role="listitem"
      data-key={key}
      data-state={state}
      aria-current={isSungState(state) ? 'true' : undefined}
      className={cn(
        'relative col-span-2 min-w-0 items-center justify-center border-thick md:col-span-1 md:row-span-2',
        varjit ? STRIP_BLOCK : OWN_BLOCK,
        varjit ? STRIP_PLACE[place] : OWN_PLACE[place],
        tonicAtRest ? TONIC_AT_REST : LOOK[state],
      )}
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
    <Stack role="list" aria-label={say('label')} className={LADDER}>
      <Stack data-part="strip" aria-hidden="true" className={STRIP} />
      {describeLadder(props).map((block) => (
        <Block key={block.key} block={block} varjitNote={say('varjit')} />
      ))}
    </Stack>
  )
}
