import { Tabs as TabsPrimitive } from '@base-ui/react/tabs'
import { cn } from '../lib/cn'

type WithClassName<Props> = Omit<Props, 'className'> & { className?: string }

/** A set of tabs with the panel each one shows. */
export function Tabs({ className, ...props }: WithClassName<TabsPrimitive.Root.Props>) {
  return <TabsPrimitive.Root data-slot="tabs" className={cn('flex flex-col gap-2', className)} {...props} />
}

/** The row of tabs. Give it an `aria-label`. */
export function TabsList({ className, ...props }: WithClassName<TabsPrimitive.List.Props>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn('inline-flex w-fit items-stretch border-thick border-foreground', className)}
      {...props}
    />
  )
}

/** One tab: a flat block that fills when it is the selected one. */
export function TabsTab({ className, ...props }: WithClassName<TabsPrimitive.Tab.Props>) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-tab"
      className={cn(
        'inline-flex h-control-sm cursor-pointer items-center justify-center rounded-md border-0 bg-transparent px-4 py-0',
        'font-sans text-base font-semibold whitespace-nowrap text-foreground select-none',
        'outline-ring focus-visible:outline-2 focus-visible:outline-offset-2',
        'data-active:bg-foreground data-active:font-bold data-active:text-background',
        'disabled:pointer-events-none disabled:opacity-50',
        className,
      )}
      {...props}
    />
  )
}

/** What a tab shows. Only the selected tab's panel is rendered. */
export function TabsPanel({ className, ...props }: WithClassName<TabsPrimitive.Panel.Props>) {
  return <TabsPrimitive.Panel data-slot="tabs-panel" className={cn('outline-none', className)} {...props} />
}
