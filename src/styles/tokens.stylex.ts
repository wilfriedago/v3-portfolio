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
  body: 'var(--font-body)',
  display: 'var(--font-display)',
  mono: 'var(--font-mono)'
})

export const fontSize = stylex.defineVars({
  base: 'var(--font-size-base)',
  lg: 'var(--font-size-lg)',
  md: 'var(--font-size-md)',
  sm: 'var(--font-size-sm)',
  xl: 'var(--font-size-xl)',
  xl2: 'var(--font-size-2xl)',
  xl3: 'var(--font-size-3xl)',
  xl4: 'var(--font-size-4xl)',
  xl5: 'var(--font-size-5xl)',
  xs: 'var(--font-size-xs)',
  xs2: 'var(--font-size-2xs)',
  xs3: 'var(--font-size-3xs)',
  xs4: 'var(--font-size-4xs)'
})

export const fontWeight = stylex.defineVars({
  regular: 'var(--font-weight-regular)',
  medium: 'var(--font-weight-medium)',
  semibold: 'var(--font-weight-semibold)'
})

export const lineHeight = stylex.defineVars({
  none: 'var(--line-height-none)',
  normal: 'var(--line-height-normal)',
  relaxed: 'var(--line-height-relaxed)',
  snug: 'var(--line-height-snug)',
  tight: 'var(--line-height-tight)'
})

export const letterSpacing = stylex.defineVars({
  normal: 'var(--letter-spacing-normal)',
  tight: 'var(--letter-spacing-tight)',
  tighter: 'var(--letter-spacing-tighter)',
  wide: 'var(--letter-spacing-wide)',
  wider: 'var(--letter-spacing-wider)'
})

export const space = stylex.defineVars({
  none: 'var(--space-0)',
  x1: 'var(--space-1)',
  x10: 'var(--space-10)',
  x12: 'var(--space-12)',
  x16: 'var(--space-16)',
  x2: 'var(--space-2)',
  x20: 'var(--space-20)',
  x24: 'var(--space-24)',
  x3: 'var(--space-3)',
  x32: 'var(--space-32)',
  x4: 'var(--space-4)',
  x5: 'var(--space-5)',
  x6: 'var(--space-6)',
  x8: 'var(--space-8)'
})

export const radius = stylex.defineVars({
  full: 'var(--radius-full)',
  lg: 'var(--radius-lg)',
  md: 'var(--radius-md)',
  none: 'var(--radius-none)',
  sm: 'var(--radius-sm)',
  xl: 'var(--radius-xl)',
  xs: 'var(--radius-xs)'
})

export const borderWidth = stylex.defineVars({
  none: 'var(--border-width-none)',
  thick: 'var(--border-width-thick)',
  thin: 'var(--border-width-thin)'
})

export const shadow = stylex.defineVars({
  accentGlow: 'var(--elevation-accent)',
  lg: 'var(--elevation-high)',
  md: 'var(--elevation-medium)',
  sm: 'var(--elevation-low)'
})

export const motion = stylex.defineVars({
  base: 'var(--motion-base)',
  ease: 'var(--motion-ease)',
  easeOut: 'var(--motion-ease-out)',
  fast: 'var(--motion-fast)',
  slow: 'var(--motion-slow)'
})

export const layout = stylex.defineVars({
  gutter: 'var(--layout-gutter)',
  maxWidth: 'var(--layout-max-width)',
  navHeight: 'var(--nav-height)',
  proseWidth: 'var(--layout-prose-width)'
})

/** Component-owned values. See `src/styles/tokens/components.css`. */
export const button = stylex.defineVars({
  borderWidth: 'var(--button-border-width)',
  fontFamily: 'var(--button-font-family)',
  fontSize: 'var(--button-font-size)',
  fontSizeSm: 'var(--button-font-size-sm)',
  gap: 'var(--button-gap)',
  ghostBg: 'var(--button-ghost-bg)',
  ghostBgHover: 'var(--button-ghost-bg-hover)',
  ghostBorder: 'var(--button-ghost-border)',
  ghostFg: 'var(--button-ghost-fg)',
  ghostFgHover: 'var(--button-ghost-fg-hover)',
  heightLg: 'var(--button-height-lg)',
  heightMd: 'var(--button-height-md)',
  heightSm: 'var(--button-height-sm)',
  outlineBg: 'var(--button-outline-bg)',
  outlineBgHover: 'var(--button-outline-bg-hover)',
  outlineBorder: 'var(--button-outline-border)',
  outlineBorderHover: 'var(--button-outline-border-hover)',
  outlineFg: 'var(--button-outline-fg)',
  paddingInlineLg: 'var(--button-padding-inline-lg)',
  paddingInlineMd: 'var(--button-padding-inline-md)',
  paddingInlineSm: 'var(--button-padding-inline-sm)',
  primaryBg: 'var(--button-primary-bg)',
  primaryBgHover: 'var(--button-primary-bg-hover)',
  primaryBorder: 'var(--button-primary-border)',
  primaryBorderHover: 'var(--button-primary-border-hover)',
  primaryFg: 'var(--button-primary-fg)',
  radius: 'var(--button-radius)',
  secondaryBg: 'var(--button-secondary-bg)',
  secondaryBgHover: 'var(--button-secondary-bg-hover)',
  secondaryBorder: 'var(--button-secondary-border)',
  secondaryBorderHover: 'var(--button-secondary-border-hover)',
  secondaryFg: 'var(--button-secondary-fg)'
})

export const card = stylex.defineVars({
  bg: 'var(--card-bg)',
  bgHover: 'var(--card-bg-hover)',
  border: 'var(--card-border)',
  borderHover: 'var(--card-border-hover)',
  gap: 'var(--card-gap)',
  padding: 'var(--card-padding)',
  paddingLg: 'var(--card-padding-lg)',
  radius: 'var(--card-radius)',
  radiusLg: 'var(--card-radius-lg)',
  shadowHover: 'var(--card-shadow-hover)'
})

export const nav = stylex.defineVars({
  bg: 'var(--nav-bg)',
  blur: 'var(--nav-blur)',
  border: 'var(--nav-border)',
  gap: 'var(--nav-gap)',
  height: 'var(--nav-height)',
  itemBgHover: 'var(--nav-item-bg-hover)',
  itemFg: 'var(--nav-item-fg)',
  itemFgActive: 'var(--nav-item-fg-active)',
  itemFgHover: 'var(--nav-item-fg-hover)',
  itemPaddingBlock: 'var(--nav-item-padding-block)',
  itemPaddingInline: 'var(--nav-item-padding-inline)',
  itemRadius: 'var(--nav-item-radius)'
})

export const input = stylex.defineVars({
  bg: 'var(--input-bg)',
  border: 'var(--input-border)',
  borderFocus: 'var(--input-border-focus)',
  borderHover: 'var(--input-border-hover)',
  borderInvalid: 'var(--input-border-invalid)',
  borderWidth: 'var(--input-border-width)',
  fg: 'var(--input-fg)',
  fontSize: 'var(--input-font-size)',
  height: 'var(--input-height)',
  paddingBlock: 'var(--input-padding-block)',
  paddingInline: 'var(--input-padding-inline)',
  placeholder: 'var(--input-placeholder)',
  radius: 'var(--input-radius)'
})

export const field = stylex.defineVars({
  descriptionFg: 'var(--field-description-fg)',
  errorFg: 'var(--field-error-fg)',
  gap: 'var(--field-gap)',
  labelFg: 'var(--field-label-fg)'
})

export const checkbox = stylex.defineVars({
  bg: 'var(--checkbox-bg)',
  bgChecked: 'var(--checkbox-bg-checked)',
  border: 'var(--checkbox-border)',
  borderChecked: 'var(--checkbox-border-checked)',
  borderHover: 'var(--checkbox-border-hover)',
  borderInvalid: 'var(--checkbox-border-invalid)',
  borderWidth: 'var(--checkbox-border-width)',
  fgChecked: 'var(--checkbox-fg-checked)',
  gap: 'var(--checkbox-gap)',
  radius: 'var(--checkbox-radius)',
  size: 'var(--checkbox-size)'
})

export const badge = stylex.defineVars({
  bg: 'var(--badge-bg)',
  bgHover: 'var(--badge-bg-hover)',
  fg: 'var(--badge-fg)',
  fgHover: 'var(--badge-fg-hover)',
  fontSize: 'var(--badge-font-size)',
  paddingBlock: 'var(--badge-padding-block)',
  paddingInline: 'var(--badge-padding-inline)',
  radius: 'var(--badge-radius)'
})

export const hero = stylex.defineVars({
  columnGap: 'var(--hero-column-gap)',
  gap: 'var(--hero-gap)',
  paddingBlockEnd: 'var(--hero-padding-block-end)',
  paddingBlockStart: 'var(--hero-padding-block-start)'
})

export const section = stylex.defineVars({
  headerGap: 'var(--section-header-gap)',
  headerMargin: 'var(--section-header-margin)',
  paddingBlock: 'var(--section-padding-block)'
})
