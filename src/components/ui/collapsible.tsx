import type { ComponentProps } from 'react'
import { Chevron } from '../lib/chevron'
import { cn } from '../lib/cn'

/** A section that opens and closes, closed until it is opened. It is the browser's own `<details>`. */
export function Collapsible({ className, ...props }: ComponentProps<'details'>) {
  return <details data-slot="collapsible" className={cn('group w-full', className)} {...props} />
}

/** The line that is always there and opens or closes the section. */
export function CollapsibleTrigger({ className, children, ...props }: ComponentProps<'summary'>) {
  return (
    <summary
      data-slot="collapsible-trigger"
      className={cn(
        'flex h-control-sm cursor-pointer list-none items-center justify-between gap-2 marker:hidden hover:underline',
        'font-sans text-base font-semibold text-foreground select-none',
        'outline-ring focus-visible:outline-2 focus-visible:outline-offset-2',
        className,
      )}
      {...props}
    >
      {children}
      <Chevron className="group-open:rotate-180" />
    </summary>
  )
}

/** What the section holds. */
export function CollapsibleContent({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="collapsible-content" className={cn('pt-2', className)} {...props} />
}
