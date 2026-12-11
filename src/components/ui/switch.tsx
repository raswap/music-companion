import type { ComponentProps } from 'react'
import { cn } from '../lib/cn'

interface SwitchProps extends Omit<ComponentProps<'input'>, 'type' | 'role' | 'onChange'> {
  /** The switch's name, shown beside it. */
  label: string
  onCheckedChange: (checked: boolean) => void
}

/**
 * A setting that is on or off. It is the browser's own checkbox with the
 * switch role, so the keyboard and a screen reader work it as one; the
 * track and its thumb are drawn beside it, and the whole label is the target.
 */
export function Switch({ className, label, onCheckedChange, ...props }: SwitchProps) {
  return (
    <label data-slot="switch" className={cn('flex min-h-control-sm w-full cursor-pointer flex-row items-center justify-between gap-3', className)}>
      <span data-slot="switch-label" className="font-sans text-base font-semibold text-foreground">
        {label}
      </span>
      <input type="checkbox" role="switch" className="peer sr-only" onChange={(event) => onCheckedChange(event.target.checked)} {...props} />
      <span
        aria-hidden="true"
        data-slot="switch-track"
        className={cn(
          'relative h-6 w-12 shrink-0 border-thick border-foreground bg-card',
          'outline-ring peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2',
          'peer-disabled:opacity-50',
          'after:absolute after:inset-y-0.5 after:start-0.5 after:w-4 after:bg-foreground',
          'after:transition-transform after:duration-fast after:ease-standard motion-reduce:after:transition-none',
          'peer-checked:bg-foreground peer-checked:after:translate-x-6 peer-checked:after:bg-background',
        )}
      />
    </label>
  )
}
