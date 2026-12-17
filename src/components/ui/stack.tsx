import type { ComponentProps } from 'react'
import { cn } from '../lib/cn'

interface StackProps extends ComponentProps<'div'> {
  /** The element it is: a plain box, or one of the page's landmarks. */
  as?: 'div' | 'main' | 'header' | 'footer' | 'section'
}

/** A box that lays its children out in a column; pass `flex-row` for a row. */
export function Stack({ as: Element = 'div', className, ...props }: StackProps) {
  return <Element data-slot="stack" className={cn('flex flex-col', className)} {...props} />
}
