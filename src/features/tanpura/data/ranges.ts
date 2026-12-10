/** The volume slider: silent to full, spoken as a percentage. */
export const VOLUME_RANGE = { min: 0, max: 1, step: 0.01, format: { style: 'percent' } } as const

/** The brightness slider, in decibels above 2.5 kHz. 0 is the recording as it is. */
export const BRIGHTNESS_RANGE = { min: -18, max: 6, step: 1 } as const
