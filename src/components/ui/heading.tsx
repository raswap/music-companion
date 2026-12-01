import type { ComponentProps } from 'react'
import { cn } from '../lib/cn'

interface HeadingProps extends ComponentProps<'h1'> {
  /** The heading's rank in the page outline. It does not change the size. */
  level: 1 | 2 | 3
}

/** A title in the display face. */
export function Heading({ level, className, ...props }: HeadingProps) {
  const Tag = `h${level}` as const
  return (
    <Tag
      data-slot="heading"
      className={cn('m-0 font-display text-2xl font-regular tracking-normal text-foreground', className)}
      {...props}
    />
  )
}
