import type { ComponentProps } from 'react'
import { cn } from '../lib/cn'

/** A box that lays its children out in a column; pass `flex-row` for a row. */
export function Stack({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="stack" className={cn('flex flex-col', className)} {...props} />
}
