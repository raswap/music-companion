import { Slider as SliderPrimitive } from '@base-ui/react/slider'
import { cn } from '../lib/cn'

interface SliderProps extends Omit<SliderPrimitive.Root.Props<number>, 'className' | 'children'> {
  className?: string
  /** The slider's name, shown above it. */
  label: string
  /** The value in words, shown beside the label and spoken, for when a number `format` cannot say it. */
  valueText?: string
}

/** One value picked along a line, under its label. */
export function Slider({ className, label, valueText, ...props }: SliderProps) {
  return (
    <SliderPrimitive.Root data-slot="slider" thumbAlignment="edge" className={cn('flex w-full flex-col gap-1', className)} {...props}>
      <div className="flex justify-between gap-2">
        <SliderPrimitive.Label data-slot="slider-label" className="font-sans text-sm font-semibold text-muted-foreground">
          {label}
        </SliderPrimitive.Label>
        {valueText && (
          <span data-slot="slider-value" aria-hidden="true" className="font-mono text-sm whitespace-nowrap text-foreground tabular-nums">
            {valueText}
          </span>
        )}
      </div>
      <SliderPrimitive.Control
        data-slot="slider-control"
        className="flex h-control-sm w-full cursor-pointer touch-none items-center select-none data-disabled:pointer-events-none data-disabled:opacity-50"
      >
        <SliderPrimitive.Track className="h-2 w-full border-thick border-foreground bg-card">
          <SliderPrimitive.Indicator className="bg-foreground" />
          <SliderPrimitive.Thumb
            aria-valuetext={valueText}
            className="size-6 border-thick border-foreground bg-primary outline-ring has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
          />
        </SliderPrimitive.Track>
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  )
}
