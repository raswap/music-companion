import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

/*
 * The merge must know which of our token names are sizes, weights and so
 * on: without this list `text-display` would be taken for a colour. Add a
 * name here when `src/app/theme.css` gains a token that Tailwind does not
 * ship by default; `src/app/theme.test.ts` fails until you do.
 */
const merge = extendTailwindMerge({
  extend: {
    theme: {
      text: ['display', 'dial-swara', 'dial-swara-long', 'dial-script', 'dial-cents'],
      'font-weight': ['regular'],
      tracking: ['display', 'label'],
      shadow: ['glow-in-tune', 'glow-out-of-raga'],
      ease: ['standard', 'emphasized'],
      container: ['page', 'dial', 'side'],
      animate: ['turn', 'shake', 'lit', 'pluck-0', 'pluck-1', 'pluck-2', 'pluck-3'],
      spacing: ['control-sm', 'control', 'control-lg', 'mark', 'mark-thin'],
    },
    classGroups: {
      duration: [{ duration: ['fast', 'base', 'slow'] }],
      'border-w': [{ border: ['hairline', 'thick'] }],
      z: [{ z: ['base', 'sticky', 'overlay', 'toast'] }],
      'grid-cols': [{ 'grid-cols': ['practice', 'practice-md'] }],
      'grid-rows': [{ 'grid-rows': ['practice'] }],
    },
  },
})

/**
 * Joins class names; when two set the same property the later one wins, so
 * a caller's `className` can override a kit default.
 */
export function cn(...inputs: ClassValue[]): string {
  return merge(clsx(inputs))
}
