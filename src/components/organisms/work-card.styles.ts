import * as stylex from '@stylexjs/stylex'

import { media } from '~/styles/media.stylex'
import {
  color,
  font,
  fontSize,
  fontWeight,
  letterSpacing,
  lineHeight,
  motion,
  radius,
  shadow,
  space
} from '~/styles/tokens.stylex'

const styles = stylex.create({
  card: {
    backgroundColor: { ':hover': color.surfaceRaised, default: color.surface },
    borderColor: { ':hover': color.borderAccent, default: color.border },
    borderRadius: radius.xl,
    borderStyle: 'solid',
    borderWidth: '1px',
    boxShadow: { ':hover': shadow.lg, default: 'none' },
    display: 'grid',
    gridTemplateColumns: { default: '1fr 1fr', [media.md]: '1fr' },
    overflow: 'hidden',
    position: 'relative',
    transform: { ':hover': 'translateY(-2px)', default: 'none' },
    transitionDuration: motion.base,
    transitionProperty: 'background-color, border-color, box-shadow, transform',
    transitionTimingFunction: motion.ease
  },
  /*
   * The click target: an overlay that covers the card and carries its name.
   * Everything the card shows sits above it in the stacking order so that
   * links inside the content — there are none today, but the tag list is one
   * change away — stay clickable.
   */
  cardLink: {
    borderRadius: radius.xl,
    inset: 0,
    position: 'absolute',
    zIndex: 0
  },
  content: {
    alignItems: 'flex-start',
    display: 'flex',
    flexDirection: 'column',
    padding: { default: space.x8, [media.sm]: space.x6 }
  },
  description: {
    color: color.fgMuted,
    fontSize: fontSize.base,
    marginBottom: space.x5
  },
  eyebrow: {
    color: color.accent,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    letterSpacing: letterSpacing.wide,
    marginBottom: space.x3
  },
  link: {
    alignItems: 'center',
    color: color.accent,
    display: 'inline-flex',
    fontFamily: font.mono,
    fontSize: fontSize.sm,
    gap: space.x2,
    marginTop: 'auto'
  },
  small: {
    gridTemplateColumns: '1fr'
  },
  stat: {
    alignItems: 'baseline',
    display: 'flex',
    gap: space.x2,
    marginBottom: space.x5
  },
  statLabel: {
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs
  },
  statNumber: {
    color: color.accent,
    fontFamily: font.display,
    fontSize: fontSize.xl2
  },
  tag: {
    backgroundColor: color.surfaceOverlay,
    borderRadius: radius.sm,
    color: color.fgMuted,
    fontFamily: font.mono,
    fontSize: fontSize.xs3,
    paddingBlock: space.x1,
    paddingInline: space.x2
  },
  tags: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: space.x2,
    listStyle: 'none',
    margin: 0,
    marginBottom: space.x5,
    padding: 0
  },
  title: {
    color: color.fg,
    fontFamily: font.display,
    fontSize: { default: fontSize.xl2, [media.sm]: fontSize.xl },
    fontWeight: fontWeight.regular,
    letterSpacing: letterSpacing.tight,
    lineHeight: lineHeight.snug,
    marginBottom: space.x3
  },
  visual: {
    alignItems: 'center',
    backgroundColor: color.bgSubtle,
    borderInlineEndColor: color.border,
    borderInlineEndStyle: 'solid',
    borderInlineEndWidth: { default: '1px', [media.md]: 0 },
    display: 'flex',
    justifyContent: 'center',
    minHeight: { default: '220px', [media.md]: '160px' },
    padding: space.x6
  },
  visualSmall: {
    borderBottomColor: color.border,
    borderBottomStyle: 'solid',
    borderBottomWidth: '1px',
    borderInlineEndWidth: 0,
    minHeight: '150px'
  }
})

export default styles
