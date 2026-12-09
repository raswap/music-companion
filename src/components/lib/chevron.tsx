import { cn } from './cn'

/** A small arrowhead pointing down, in the colour of the text around it. For the kit's own use. */
export function Chevron({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" className={cn('size-4 shrink-0', className)}>
      <path d="M3 6l5 5 5-5" />
    </svg>
  )
}
