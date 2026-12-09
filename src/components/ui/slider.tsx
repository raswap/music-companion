import { Slider as SliderPrimitive } from '@base-ui/react/slider'
import { cn } from '../lib/cn'

interface SliderProps extends Omit<SliderPrimitive.Root.Props<number>, 'className' | 'children'> {
  className?: string
}

/**
 * One value picked along a line. Give it an `aria-label`. The value is
 * spoken through `format`, or through `aria-valuetext` when a number
 * format cannot say it.
 */
export function Slider({ className, 'aria-label': label, 'aria-valuetext': valueText, ...props }: SliderProps) {
  return (
    <SliderPrimitive.Root data-slot="slider" thumbAlignment="edge" className={cn('w-full', className)} {...props}>
      <SliderPrimitive.Control
        data-slot="slider-control"
        className="flex h-control-sm w-full cursor-pointer touch-none items-center select-none data-disabled:pointer-events-none data-disabled:opacity-50"
      >
        <SliderPrimitive.Track className="h-2 w-full border-thick border-foreground bg-card">
          <SliderPrimitive.Indicator className="bg-foreground" />
          <SliderPrimitive.Thumb
            aria-label={label}
            aria-valuetext={valueText}
            className="size-6 border-thick border-foreground bg-primary outline-ring has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
          />
        </SliderPrimitive.Track>
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  )
}
