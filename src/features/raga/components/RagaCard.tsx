import { Heading, Stack, Tabs, TabsList, TabsPanel, TabsTab, Text, cn } from '@/components'
import { RAGAS, type Raga } from '@/domain'
import { describeRaga, type RagaSummary } from '../helpers/raga-card'

interface Props {
  raga: Raga
  onChange: (raga: Raga) => void
}

const ROW_LABEL = 'text-xs font-bold tracking-label text-inherit uppercase'
/** Shown from the md breakpoint only: below it the card is a strip of the tabs and the aroha. */
const WIDE_ONLY = 'hidden md:block'

function Steps({ part, title, swaras, className }: { part: string; title: string; swaras: RagaSummary['aroha']; className?: string }) {
  return (
    <Stack data-part={part} className={cn('items-end md:flex-row md:items-baseline md:gap-3', className)}>
      <Text className={ROW_LABEL}>{title}</Text>
      <Stack className="flex-row flex-wrap gap-x-2">
        {swaras.map((swara, position) => (
          // The same swara can come twice in a scale, so the position is part of the key.
          <Text key={`${position}-${swara.id}`} data-part="step" className="font-bold text-inherit">
            {swara.label}
          </Text>
        ))}
      </Stack>
    </Stack>
  )
}

/** Chooses the raga and outlines it: when it is sung, its scale up and down, its strongest swaras. */
export function RagaCard({ raga, onChange }: Props) {
  const { name, time, thaat, aroha, avaroha, vadi, samvadi, description } = describeRaga(raga)
  const choose = (id: string) => {
    const next = RAGAS.find((candidate) => candidate.id === id)
    if (next) onChange(next)
  }

  return (
    <Tabs
      value={raga.id}
      onValueChange={choose}
      className="flex-row items-center justify-between gap-4 bg-secondary p-4 text-secondary-foreground md:flex-col md:items-stretch md:p-6"
    >
      <TabsList aria-label="Raga" className="border-secondary-foreground">
        {RAGAS.map((option) => (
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
            {name}
          </Heading>
          <Text data-part="when" className={cn('font-semibold text-inherit', WIDE_ONLY)}>{`${time} · ${thaat}`}</Text>
          <Steps part="aroha" title="Aroha" swaras={aroha} />
          <Steps part="avaroha" title="Avaroha" swaras={avaroha} className="hidden md:flex" />
          <Text data-part="vadi" className={cn('font-semibold text-inherit', WIDE_ONLY)}>{`Vadi ${vadi.label} · Samvadi ${samvadi.label}`}</Text>
          <Text data-part="description" className={cn('text-sm text-inherit', WIDE_ONLY)}>
            {description}
          </Text>
        </Stack>
      </TabsPanel>
    </Tabs>
  )
}
