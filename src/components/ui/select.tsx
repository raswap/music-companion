import type { ComponentProps } from 'react'
import { Chevron } from '../lib/chevron'
import { cn } from '../lib/cn'

interface SelectProps extends Omit<ComponentProps<'select'>, 'onChange'> {
  onValueChange: (value: string) => void
}

/**
 * A choice of one from a list. It is the browser's own select, so a
 * phone opens its own picker. Give it an `aria-label` and `SelectOption`s.
 */
export function Select({ className, onValueChange, ...props }: SelectProps) {
  return (
    <span data-slot="select" className="relative flex w-full">
      <select
        className={cn(
          'h-control-sm w-full min-w-0 cursor-pointer appearance-none truncate rounded-md border-thick border-foreground bg-card ps-3 pe-10',
          'font-sans text-base font-semibold text-foreground',
          'outline-ring focus-visible:outline-2 focus-visible:outline-offset-2',
          'disabled:pointer-events-none disabled:opacity-50',
          className,
        )}
        onChange={(event) => onValueChange(event.target.value)}
        {...props}
      />
      <Chevron className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-foreground" />
    </span>
  )
}

/** One of the choices in a `Select`. */
export function SelectOption({ className, ...props }: ComponentProps<'option'>) {
  return <option data-slot="select-option" className={cn('bg-card text-foreground', className)} {...props} />
}
