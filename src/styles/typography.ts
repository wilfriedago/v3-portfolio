import * as stylex from '@stylexjs/stylex'

import { media } from '~/styles/media.stylex'
import { font, fontSize, fontWeight, letterSpacing, lineHeight } from '~/styles/tokens.stylex'

/**
 * The typographic scale, defined once.
 *
 * Every size, weight, line height and tracking pairing in the UI comes from
 * here. Components apply a named style — `text.heading2` — instead of
 * re-specifying four properties, so a change to the scale lands everywhere at
 * once and two headings can never drift a pixel apart.
 *
 * Use the `Text` atom where you want the style and the element chosen together;
 * spread these directly when a component already owns its element.
 *
 * Roles: serif for display and headings, sans for reading, mono for metadata
 * and anything that should read as data rather than prose.
 */
export const text = stylex.create({
  /** Default reading text. */
  body: {
    fontFamily: font.body,
    fontSize: fontSize.md,
    fontWeight: fontWeight.regular,
    letterSpacing: letterSpacing.normal,
    lineHeight: lineHeight.relaxed
  },

  bodySmall: {
    fontFamily: font.body,
    fontSize: fontSize.base,
    fontWeight: fontWeight.regular,
    letterSpacing: letterSpacing.normal,
    lineHeight: lineHeight.normal
  },

  /** Secondary detail: dates, counts, footnotes. */
  caption: {
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    fontWeight: fontWeight.regular,
    letterSpacing: letterSpacing.wide,
    lineHeight: lineHeight.normal
  },

  /** Inline code and anything that is literally a string of code. */
  code: {
    fontFamily: font.mono,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.regular,
    letterSpacing: letterSpacing.normal,
    lineHeight: lineHeight.normal
  },

  /** The one-per-page statement. Fluid, because it is the only type that needs to be. */
  display: {
    fontFamily: font.display,
    fontSize: 'clamp(2.5rem, 7vw, 4.5rem)',
    fontWeight: fontWeight.regular,
    letterSpacing: letterSpacing.tighter,
    lineHeight: lineHeight.tight
  },

  /** Small mono label above a heading. Uppercase and widely tracked. */
  eyebrow: {
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    fontWeight: fontWeight.regular,
    letterSpacing: letterSpacing.wider,
    lineHeight: lineHeight.normal,
    textTransform: 'uppercase'
  },

  heading1: {
    fontFamily: font.display,
    fontSize: { default: 'clamp(2.125rem, 6vw, 3.5rem)' },
    fontWeight: fontWeight.semibold,
    letterSpacing: letterSpacing.tighter,
    lineHeight: lineHeight.tight
  },

  heading2: {
    fontFamily: font.display,
    fontSize: { default: fontSize.xl3, [media.sm]: fontSize.xl2 },
    fontWeight: fontWeight.semibold,
    letterSpacing: letterSpacing.tighter,
    lineHeight: lineHeight.snug
  },

  heading3: {
    fontFamily: font.display,
    fontSize: { default: fontSize.xl, [media.sm]: fontSize.lg },
    fontWeight: fontWeight.semibold,
    letterSpacing: letterSpacing.tight,
    lineHeight: lineHeight.snug
  },

  /** Names a value — a definition term, a field label, a stat's unit. */
  label: {
    fontFamily: font.mono,
    fontSize: fontSize.xs2,
    fontWeight: fontWeight.medium,
    letterSpacing: letterSpacing.wider,
    lineHeight: lineHeight.normal,
    textTransform: 'uppercase'
  },

  /** A larger serif lead paragraph, for page intros. */
  lead: {
    fontFamily: font.body,
    fontSize: fontSize.lg,
    fontWeight: fontWeight.regular,
    letterSpacing: letterSpacing.normal,
    lineHeight: lineHeight.relaxed
  }
})

/** The named styles, for props that select one. */
export type TextVariant = keyof typeof text
