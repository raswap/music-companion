/** The languages the interface is offered in. */
export const LANGUAGE = {
  ENGLISH: 'ENGLISH',
  HINDI: 'HINDI',
} as const
export type Language = (typeof LANGUAGE)[keyof typeof LANGUAGE]
