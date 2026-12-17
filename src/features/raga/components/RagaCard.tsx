import { Heading, Stack, Tabs, TabsList, TabsPanel, TabsTab, Text, cn } from '@/components'
import type { Raga } from '@/domain'
import { SWARA_MARK } from '@/helpers/swara-mark'
import type { WrittenSwara } from '@/helpers/swara-script'
import { describeRaga, ragaChooser } from '../helpers/raga-card'
import { useRagaWords } from '../hooks/useRagaWords'

interface Props {
  raga: Raga
  onChange: (raga: Raga) => void
}

const ROW_LABEL = 'text-xs font-bold tracking-label text-inherit uppercase'
/** Shown from the md breakpoint only: below it the card is a strip of the tabs and the aroha. */
const WIDE_ONLY = 'hidden md:block'

function Steps({ part, title, swaras, className }: { part: string; title: string; swaras: WrittenSwara[]; className?: string }) {
  return (
    <Stack data-part={part} className={cn('items-end md:flex-row md:items-baseline md:gap-3', className)}>
      <Text className={ROW_LABEL}>{title}</Text>
      {/* Below md the Latin labels wrap to a second line and the Devanagari do not, so the height of two is kept for both. */}
      {/* Two lines kept for the swaras on a phone, and from lg in the narrow column, where Todi's wrap; one in between. */}
      <Stack className="min-h-12 flex-row flex-wrap content-start gap-x-2 md:min-h-0 lg:min-h-12">
        {swaras.map((swara, position) => (
          // The same swara can come twice in a scale, so the position is part of the key.
          <Text key={`${position}-${swara.text}`} data-part="step" data-mark={swara.mark} className={cn('font-bold text-inherit', SWARA_MARK[swara.mark])}>
            {swara.text}
          </Text>
        ))}
      </Stack>
    </Stack>
  )
}

/** Chooses the raga and outlines it: when it is sung, its scale up and down, its strongest swaras. */
export function RagaCard({ raga, onChange }: Props) {
  const summary = describeRaga(raga)
  const words = useRagaWords(summary)

  return (
    <Tabs
      value={raga.id}
      onValueChange={ragaChooser(onChange)}
      className="flex-row items-center justify-between gap-4 bg-secondary p-4 text-secondary-foreground md:flex-col md:items-stretch md:p-6"
    >
      <TabsList aria-label={words.label} className="border-secondary-foreground">
        {words.tabs.map((option) => (
          <TabsTab
            key={option.id}
            value={option.id}
            className="text-secondary-foreground data-active:bg-secondary-foreground data-active:text-secondary"
          >
            {option.name}
          </TabsTab>
        ))}
      </TabsList>
      <TabsPanel value={raga.id}>
        <Stack className="gap-1 md:gap-2">
          <Heading level={2} data-part="name" className={cn('text-4xl text-inherit', WIDE_ONLY)}>
            {words.name}
          </Heading>
          <Text data-part="when" className={cn('font-semibold text-inherit', WIDE_ONLY)}>
            {words.when}
          </Text>
          <Steps part="aroha" title={words.arohaTitle} swaras={words.aroha} />
          <Steps part="avaroha" title={words.avarohaTitle} swaras={words.avaroha} className="hidden md:flex" />
          <Text data-part="vadi" className={cn('font-semibold text-inherit', WIDE_ONLY)}>
            {words.vadi}
          </Text>
          {/* From lg the card is in the narrow column, where the description takes up to three lines: all three are kept. */}
          <Text data-part="description" className={cn('text-sm text-inherit lg:line-clamp-3 lg:h-17', WIDE_ONLY)}>
            {words.description}
          </Text>
        </Stack>
      </TabsPanel>
    </Tabs>
  )
}
