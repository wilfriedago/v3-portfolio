import * as stylex from '@stylexjs/stylex'

/**
 * Typed StyleX handles onto the design tokens.
 *
 * The values live in `src/styles/tokens/` as three layers — primitives (raw
 * values), semantics (purpose), components (component-owned). Each entry below
 * is a static `var()` reference, which StyleX accepts inside `defineVars` and
 * which keeps components, the global stylesheets and any other consumer reading
 * the same literals.
 *
 * Components should reach for `semantic` and `component` tokens. `primitive` is
 * exported for the rare case a component genuinely needs a raw value, and using
 * it is a signal that a semantic token is missing.
 */

export const color = stylex.defineVars({
  // Surfaces
  bg: 'var(--color-bg)',
  bgSubtle: 'var(--color-bg-subtle)',
  surface: 'var(--color-surface)',
  surfaceRaised: 'var(--color-surface-raised)',
  surfaceOverlay: 'var(--color-surface-overlay)',

  // Foreground
  fg: 'var(--color-fg)',
  fgMuted: 'var(--color-fg-muted)',
  fgSubtle: 'var(--color-fg-subtle)',
  fgOnAccent: 'var(--color-fg-on-accent)',

  // Borders
  border: 'var(--color-border)',
  borderStrong: 'var(--color-border-strong)',
  borderAccent: 'var(--color-border-accent)',

  // Accent
  accent: 'var(--color-accent)',
  accentHover: 'var(--color-accent-hover)',
  accentDim: 'var(--color-accent-dim)',
  accentSurface: 'var(--color-accent-surface)',
  accentBorder: 'var(--color-accent-border)',

  // Feedback
  success: 'var(--color-success)',
  warning: 'var(--color-warning)',
  error: 'var(--color-error)',

  focusRing: 'var(--color-focus-ring)'
})

export const font = stylex.defineVars({
  display: 'var(--font-display)',
  body: 'var(--font-body)',
  mono: 'var(--font-mono)'
})

export const fontSize = stylex.defineVars({
  xs4: 'var(--font-size-4xs)',
  xs3: 'var(--font-size-3xs)',
  xs2: 'var(--font-size-2xs)',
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
  none: 'var(--line-height-none)',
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
  xs: 'var(--radius-xs)',
  sm: 'var(--radius-sm)',
  md: 'var(--radius-md)',
  lg: 'var(--radius-lg)',
  xl: 'var(--radius-xl)',
  full: 'var(--radius-full)'
})

export const borderWidth = stylex.defineVars({
  none: 'var(--border-width-none)',
  thin: 'var(--border-width-thin)',
  thick: 'var(--border-width-thick)'
})

export const shadow = stylex.defineVars({
  sm: 'var(--elevation-low)',
  md: 'var(--elevation-medium)',
  lg: 'var(--elevation-high)',
  accentGlow: 'var(--elevation-accent)'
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
  navHeight: 'var(--nav-height)',
  gutter: 'var(--layout-gutter)'
})

/** Component-owned values. See `src/styles/tokens/components.css`. */
export const button = stylex.defineVars({
  radius: 'var(--button-radius)',
  heightSm: 'var(--button-height-sm)',
  heightMd: 'var(--button-height-md)',
  heightLg: 'var(--button-height-lg)',
  paddingInlineSm: 'var(--button-padding-inline-sm)',
  paddingInlineMd: 'var(--button-padding-inline-md)',
  paddingInlineLg: 'var(--button-padding-inline-lg)',
  gap: 'var(--button-gap)',
  fontFamily: 'var(--button-font-family)',
  fontSize: 'var(--button-font-size)',
  fontSizeSm: 'var(--button-font-size-sm)',
  borderWidth: 'var(--button-border-width)',

  primaryBg: 'var(--button-primary-bg)',
  primaryBgHover: 'var(--button-primary-bg-hover)',
  primaryFg: 'var(--button-primary-fg)',
  primaryBorder: 'var(--button-primary-border)',
  primaryBorderHover: 'var(--button-primary-border-hover)',

  secondaryBg: 'var(--button-secondary-bg)',
  secondaryBgHover: 'var(--button-secondary-bg-hover)',
  secondaryFg: 'var(--button-secondary-fg)',
  secondaryBorder: 'var(--button-secondary-border)',
  secondaryBorderHover: 'var(--button-secondary-border-hover)',

  outlineBg: 'var(--button-outline-bg)',
  outlineBgHover: 'var(--button-outline-bg-hover)',
  outlineFg: 'var(--button-outline-fg)',
  outlineBorder: 'var(--button-outline-border)',
  outlineBorderHover: 'var(--button-outline-border-hover)',

  ghostBg: 'var(--button-ghost-bg)',
  ghostBgHover: 'var(--button-ghost-bg-hover)',
  ghostFg: 'var(--button-ghost-fg)',
  ghostFgHover: 'var(--button-ghost-fg-hover)',
  ghostBorder: 'var(--button-ghost-border)'
})

export const card = stylex.defineVars({
  radius: 'var(--card-radius)',
  radiusLg: 'var(--card-radius-lg)',
  padding: 'var(--card-padding)',
  paddingLg: 'var(--card-padding-lg)',
  gap: 'var(--card-gap)',
  bg: 'var(--card-bg)',
  bgHover: 'var(--card-bg-hover)',
  border: 'var(--card-border)',
  borderHover: 'var(--card-border-hover)',
  shadowHover: 'var(--card-shadow-hover)'
})

export const nav = stylex.defineVars({
  height: 'var(--nav-height)',
  gap: 'var(--nav-gap)',
  itemPaddingBlock: 'var(--nav-item-padding-block)',
  itemPaddingInline: 'var(--nav-item-padding-inline)',
  itemRadius: 'var(--nav-item-radius)',
  itemFg: 'var(--nav-item-fg)',
  itemFgHover: 'var(--nav-item-fg-hover)',
  itemFgActive: 'var(--nav-item-fg-active)',
  itemBgHover: 'var(--nav-item-bg-hover)',
  bg: 'var(--nav-bg)',
  border: 'var(--nav-border)',
  blur: 'var(--nav-blur)'
})

export const badge = stylex.defineVars({
  radius: 'var(--badge-radius)',
  paddingBlock: 'var(--badge-padding-block)',
  paddingInline: 'var(--badge-padding-inline)',
  fontSize: 'var(--badge-font-size)',
  bg: 'var(--badge-bg)',
  bgHover: 'var(--badge-bg-hover)',
  fg: 'var(--badge-fg)',
  fgHover: 'var(--badge-fg-hover)'
})

export const hero = stylex.defineVars({
  paddingBlockStart: 'var(--hero-padding-block-start)',
  paddingBlockEnd: 'var(--hero-padding-block-end)',
  gap: 'var(--hero-gap)',
  columnGap: 'var(--hero-column-gap)'
})

export const section = stylex.defineVars({
  paddingBlock: 'var(--section-padding-block)',
  headerGap: 'var(--section-header-gap)',
  headerMargin: 'var(--section-header-margin)'
})
