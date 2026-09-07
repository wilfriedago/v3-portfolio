import * as stylex from '@stylexjs/stylex'

/**
 * Breakpoints and interaction queries, kept in one place so they cannot drift
 * between components.
 *
 * These are `defineConsts` rather than plain exports because StyleX inlines
 * them at compile time: any value used as a condition key inside
 * `stylex.create` has to be statically resolvable from a `.stylex.ts` file.
 *
 *   fontSize: { default: fontSize.xl3, [media.sm]: fontSize.xl2 }
 */
export const media = stylex.defineConsts({
  hover: '@media (hover: hover)',
  lg: '@media (max-width: 1120px)',
  md: '@media (max-width: 900px)',
  reducedMotion: '@media (prefers-reduced-motion: reduce)',
  sm: '@media (max-width: 640px)'
})
