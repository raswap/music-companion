import type { ComponentProps } from 'react'
import { Chevron } from '../lib/chevron'
import { cn } from '../lib/cn'

interface SelectProps extends Omit<ComponentProps<'select'>, 'onChange'> {
  /** The select's name, shown above it. */
  label: string
  onValueChange: (value: string) => void
}

/**
 * A choice of one from a list, under its label. It is the browser's own
 * select, so a phone opens its own picker. Give it `SelectOption`s.
 */
export function Select({ className, label, onValueChange, ...props }: SelectProps) {
  return (
    <label data-slot="select" className="flex w-full flex-col gap-1">
      <span data-slot="select-label" className="font-sans text-sm font-semibold text-muted-foreground">
        {label}
      </span>
      <span className="relative flex w-full">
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
    </label>
  )
}

/** One of the choices in a `Select`. */
export function SelectOption({ className, ...props }: ComponentProps<'option'>) {
  return <option data-slot="select-option" className={cn('bg-card text-foreground', className)} {...props} />
}
