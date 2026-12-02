import type { ComponentProps } from 'react'
import { cn } from '../lib/cn'

const TONES = {
  default: 'text-foreground',
  muted: 'text-muted-foreground',
} as const

interface TextProps extends ComponentProps<'p'> {
  tone?: keyof typeof TONES
}

/** A paragraph of body text. */
export function Text({ tone = 'default', className, ...props }: TextProps) {
  return (
    <p
      data-slot="text"
      className={cn('m-0 font-sans text-base font-regular', TONES[tone], className)}
      {...props}
    />
  )
}
