import * as stylex from '@stylexjs/stylex'

/**
 * Typed StyleX handles onto the design tokens.
 *
 * The raw values live in `theme.css`, not here — see the comment at the top of
 * that file for why. Each entry below is a static `var()` reference, which
 * StyleX accepts inside `defineVars` and which keeps components, the global
 * stylesheets and the Node build scripts all reading the same literals.
 *
 * Import these anywhere you would otherwise hand-write a colour or a spacing
 * value; `stylex.create` will fail the build on a token that does not exist.
 */

export const color = stylex.defineVars({
  bg: 'var(--color-bg)',
  bgSubtle: 'var(--color-bg-subtle)',
  surface: 'var(--color-surface)',
  surfaceRaised: 'var(--color-surface-raised)',
  surfaceOverlay: 'var(--color-surface-overlay)',

  border: 'var(--color-border)',
  borderStrong: 'var(--color-border-strong)',
  borderAccent: 'var(--color-border-accent)',

  text: 'var(--color-text)',
  textSecondary: 'var(--color-text-secondary)',
  textTertiary: 'var(--color-text-tertiary)',
  textInverse: 'var(--color-text-inverse)',

  accent: 'var(--color-accent)',
  accentBright: 'var(--color-accent-bright)',
  accentDim: 'var(--color-accent-dim)',
  accentSurface: 'var(--color-accent-surface)',
  accentBorder: 'var(--color-accent-border)',

  positive: 'var(--color-positive)',
  notice: 'var(--color-notice)',
  critical: 'var(--color-critical)',

  focusRing: 'var(--color-focus-ring)'
})

export const font = stylex.defineVars({
  display: 'var(--font-display)',
  body: 'var(--font-body)',
  mono: 'var(--font-mono)'
})

export const fontSize = stylex.defineVars({
  xs: 'var(--font-size-xs)',
  sm: 'var(--font-size-sm)',
  base: 'var(--font-size-base)',
  md: 'var(--font-size-md)',
  lg: 'var(--font-size-lg)',
  xl: 'var(--font-size-xl)',
  xl2: 'var(--font-size-2xl)',
  xl3: 'var(--font-size-3xl)',
  xl4: 'var(--font-size-4xl)',
  xl5: 'var(--font-size-5xl)'
})

export const fontWeight = stylex.defineVars({
  regular: 'var(--font-weight-regular)',
  medium: 'var(--font-weight-medium)',
  semibold: 'var(--font-weight-semibold)'
})

export const lineHeight = stylex.defineVars({
  tight: 'var(--line-height-tight)',
  snug: 'var(--line-height-snug)',
  normal: 'var(--line-height-normal)',
  relaxed: 'var(--line-height-relaxed)'
})

export const letterSpacing = stylex.defineVars({
  tighter: 'var(--letter-spacing-tighter)',
  tight: 'var(--letter-spacing-tight)',
  normal: 'var(--letter-spacing-normal)',
  wide: 'var(--letter-spacing-wide)',
  wider: 'var(--letter-spacing-wider)'
})

export const space = stylex.defineVars({
  none: 'var(--space-0)',
  x1: 'var(--space-1)',
  x2: 'var(--space-2)',
  x3: 'var(--space-3)',
  x4: 'var(--space-4)',
  x5: 'var(--space-5)',
  x6: 'var(--space-6)',
  x8: 'var(--space-8)',
  x10: 'var(--space-10)',
  x12: 'var(--space-12)',
  x16: 'var(--space-16)',
  x20: 'var(--space-20)',
  x24: 'var(--space-24)',
  x32: 'var(--space-32)'
})

export const radius = stylex.defineVars({
  none: 'var(--radius-none)',
  sm: 'var(--radius-sm)',
  md: 'var(--radius-md)',
  lg: 'var(--radius-lg)',
  xl: 'var(--radius-xl)',
  full: 'var(--radius-full)'
})

export const shadow = stylex.defineVars({
  sm: 'var(--shadow-sm)',
  md: 'var(--shadow-md)',
  lg: 'var(--shadow-lg)',
  accentGlow: 'var(--shadow-accent-glow)'
})

export const motion = stylex.defineVars({
  fast: 'var(--motion-fast)',
  base: 'var(--motion-base)',
  slow: 'var(--motion-slow)',
  ease: 'var(--motion-ease)',
  easeOut: 'var(--motion-ease-out)'
})

export const layout = stylex.defineVars({
  maxWidth: 'var(--layout-max-width)',
  proseWidth: 'var(--layout-prose-width)',
  navHeight: 'var(--layout-nav-height)',
  gutter: 'var(--layout-gutter)'
})
