import * as stylex from '@stylexjs/stylex'

/**
 * The site's stacking order, in one file.
 *
 * Every `z-index` that competes across components belongs here. Written out at
 * seven call sites, the order could only be reconstructed by grepping for
 * numbers and sorting them by hand — and the question a `z-index` actually
 * raises is never "what number is this" but "what is it supposed to sit over".
 *
 * `defineConsts` rather than `defineVars`, per StyleX's own guidance for
 * z-indices: nothing themes these, so they are inlined at compile time and no
 * custom property is emitted. A component cannot be handed a different stacking
 * order at runtime, which is the point.
 *
 * The gaps are deliberate: something can be slipped between two layers without
 * renumbering the rest. Purely local stacking — the layers inside a single card,
 * say — stays local and does not belong here.
 */
export const layer = stylex.defineConsts({
  /** Floating affordance over the page, under the bar. */
  backToTop: 200,
  nav: 500,
  /** Menus and popovers that escape the nav's stacking context via a portal. */
  popover: 600,
  /** Above everything a visitor can see, because it is how they get past it. */
  skipLink: 1000,
  readingProgress: 1001,
  /** Draws the pointer itself; nothing may cover it. */
  cursor: 9999
})
