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
    borderRadius: radius.lg,
    borderStyle: 'solid',
    borderWidth: '1px',
    boxShadow: { ':hover': shadow.md, default: 'none' },
    display: 'flex',
    flexDirection: 'column',
    padding: { default: space.x6, [media.sm]: space.x5 },
    position: 'relative',
    transitionDuration: motion.base,
    transitionProperty: 'background-color, border-color, box-shadow',
    transitionTimingFunction: motion.ease
  },
  compact: {
    padding: space.x5
  },
  /*
   * Stretched overlay link: the whole card navigates to the detail page, while
   * the tag and action links above it stay independently clickable.
   */
  cardLink: {
    borderRadius: radius.lg,
    inset: 0,
    position: 'absolute',
    zIndex: 0
  },
  meta: {
    alignItems: 'center',
    color: color.fgSubtle,
    display: 'flex',
    flexWrap: 'wrap',
    fontFamily: font.mono,
    fontSize: fontSize.xs3,
    gap: space.x3,
    letterSpacing: letterSpacing.wide,
    marginBottom: space.x4,
    pointerEvents: 'none',
    position: 'relative',
    textTransform: 'uppercase',
    zIndex: 1
  },
  metaPrimary: {
    color: color.accent
  },
  title: {
    color: color.fg,
    fontFamily: font.display,
    fontSize: fontSize.xl,
    fontWeight: fontWeight.regular,
    letterSpacing: letterSpacing.tight,
    lineHeight: lineHeight.snug,
    marginBottom: space.x2,
    pointerEvents: 'none',
    position: 'relative',
    zIndex: 1
  },
  description: {
    color: color.fgMuted,
    fontSize: fontSize.base,
    marginBottom: space.x5,
    pointerEvents: 'none',
    position: 'relative',
    zIndex: 1
  },
  tags: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: space.x2,
    listStyle: 'none',
    margin: 0,
    marginBottom: space.x5,
    padding: 0,
    position: 'relative',
    zIndex: 1
  },
  tag: {
    backgroundColor: { ':hover': color.accentSurface, default: color.surfaceOverlay },
    borderRadius: radius.sm,
    color: { ':hover': color.accent, default: color.fgMuted },
    display: 'inline-block',
    fontFamily: font.mono,
    fontSize: fontSize.xs3,
    paddingBlock: space.x1,
    paddingInline: space.x2,
    transitionDuration: motion.fast,
    transitionProperty: 'color, background-color',
    transitionTimingFunction: motion.ease
  },
  bottom: {
    alignItems: 'baseline',
    display: 'flex',
    flexWrap: 'wrap',
    gap: space.x4,
    justifyContent: 'space-between',
    marginTop: 'auto',
    position: 'relative',
    zIndex: 1
  },
  stat: {
    alignItems: 'baseline',
    display: 'flex',
    gap: space.x2,
    pointerEvents: 'none'
  },
  statNumber: {
    color: color.accent,
    fontFamily: font.display,
    fontSize: fontSize.xl
  },
  statLabel: {
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs3
  },
  actions: {
    display: 'flex',
    flexWrap: 'wrap',
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    // Wide enough that two adjacent targets clear the 24px separation rule.
    gap: space.x5
  },
  action: {
    alignItems: 'center',
    color: { ':hover': color.accent, default: color.fgMuted },
    display: 'inline-flex',
    gap: space.x1,
    /*
     * These sit at the foot of a card in 12px mono, which leaves a hit area
     * about 19px tall — under the 24px a pointer target needs. The box grows
     * without the text moving, so the card looks unchanged.
     */
    minHeight: '24px',
    transitionDuration: motion.fast,
    transitionProperty: 'color',
    transitionTimingFunction: motion.ease
  }
})

export default styles
