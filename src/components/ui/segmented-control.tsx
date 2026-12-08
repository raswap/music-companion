import { Radio as RadioPrimitive } from '@base-ui/react/radio'
import { RadioGroup as RadioGroupPrimitive } from '@base-ui/react/radio-group'
import { cn } from '../lib/cn'

type WithClassName<Props> = Omit<Props, 'className'> & { className?: string }

/** A choice of exactly one from a few, as a row of joined segments. Give it an `aria-label`. */
export function SegmentedControl<Value>({ className, ...props }: WithClassName<RadioGroupPrimitive.Props<Value>>) {
  return (
    <RadioGroupPrimitive
      data-slot="segmented-control"
      className={cn('inline-flex w-fit items-stretch border-thick border-foreground', className)}
      {...props}
    />
  )
}

/** One of the choices: a flat block that fills when it is the chosen one. */
export function Segment<Value>({ className, ...props }: WithClassName<RadioPrimitive.Root.Props<Value>>) {
  return (
    <RadioPrimitive.Root
      data-slot="segment"
      className={cn(
        'inline-flex h-control-sm cursor-pointer items-center justify-center px-3',
        'font-sans text-sm font-semibold whitespace-nowrap text-foreground select-none',
        'outline-ring focus-visible:outline-2 focus-visible:outline-offset-2',
        'data-checked:bg-foreground data-checked:font-bold data-checked:text-background',
        'data-disabled:pointer-events-none data-disabled:opacity-50',
        className,
      )}
      {...props}
    />
  )
}
