import { Button as ButtonPrimitive } from '@base-ui/react/button'
import { cn } from '../lib/cn'

interface ButtonProps extends Omit<ButtonPrimitive.Props, 'className'> {
  className?: string
}

/** A screen's main action: a flat block with a hard shadow in the raga's colour. */
export function Button({ className, ...props }: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(
        'inline-flex h-control-lg cursor-pointer items-center justify-center rounded-md border-0 bg-foreground px-6 py-0',
        'font-sans text-lg font-bold whitespace-nowrap text-background select-none',
        'shadow-md shadow-primary outline-ring transition ease-standard',
        'hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-lg',
        'focus-visible:outline-2 focus-visible:outline-offset-2',
        'active:translate-x-1 active:translate-y-1 active:shadow-sm',
        'data-disabled:pointer-events-none data-disabled:opacity-50',
        className,
      )}
      {...props}
    />
  )
}
