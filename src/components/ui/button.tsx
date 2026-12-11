import { Button as ButtonPrimitive } from '@base-ui/react/button'
import { cn } from '../lib/cn'

const VARIANTS = {
  /** A screen's main action: a flat block with a hard shadow in the raga's colour. */
  primary: cn(
    'h-control-lg border-0 bg-foreground px-6 text-lg text-background shadow-md shadow-primary',
    'hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-lg',
    'active:translate-x-1 active:translate-y-1 active:shadow-sm',
  ),
  /** An action beside the main one: outlined, and filled under the pointer. */
  secondary: 'h-control-sm border-thick border-foreground bg-transparent px-4 text-base text-foreground hover:bg-foreground hover:text-background',
} as const

interface ButtonProps extends Omit<ButtonPrimitive.Props, 'className'> {
  className?: string
  variant?: keyof typeof VARIANTS
}

/** An action. The main one of a screen or region unless `variant` says otherwise. */
export function Button({ className, variant = 'primary', ...props }: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(
        'inline-flex cursor-pointer items-center justify-center rounded-md py-0',
        'font-sans font-bold whitespace-nowrap select-none',
        'outline-ring transition ease-standard',
        'focus-visible:outline-2 focus-visible:outline-offset-2',
        'data-disabled:pointer-events-none data-disabled:opacity-50',
        VARIANTS[variant],
        className,
      )}
      {...props}
    />
  )
}
