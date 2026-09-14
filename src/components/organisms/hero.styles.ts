import * as stylex from '@stylexjs/stylex'

import { media } from '~/styles/media.stylex'
import {
  color,
  font,
  fontSize,
  fontWeight,
  layout,
  letterSpacing,
  lineHeight,
  motion,
  space
} from '~/styles/tokens.stylex'

const styles = stylex.create({
  ctas: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: space.x3,
    marginBottom: space.x8
  },
  description: {
    color: color.fgMuted,
    fontSize: fontSize.lg,
    marginBottom: space.x8,
    maxWidth: '52ch'
  },
  eyebrow: {
    color: color.accent,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    letterSpacing: letterSpacing.wider,
    marginBottom: space.x5,
    textTransform: 'uppercase'
  },
  grid: {
    alignItems: 'start',
    display: 'grid',
    gap: { default: space.x16, [media.md]: space.x12 },
    gridTemplateColumns: { default: '1.5fr 1fr', [media.md]: '1fr' }
  },
  hero: {
    paddingBottom: { default: space.x20, [media.md]: space.x12 },
    paddingTop: { default: space.x24, [media.md]: space.x16 },
    position: 'relative'
  },
  latest: {
    alignItems: 'center',
    color: { ':hover': color.accent, default: color.fgMuted },
    display: 'inline-flex',
    fontFamily: font.mono,
    fontSize: fontSize.sm,
    gap: space.x2,
    transitionDuration: motion.fast,
    transitionProperty: 'color',
    transitionTimingFunction: motion.ease
  },
  right: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.x6,
    justifySelf: { default: 'end', [media.md]: 'start' },
    maxWidth: layout.proseWidth
  },
  role: {
    color: color.fg,
    fontSize: { default: fontSize.xl, [media.sm]: fontSize.lg },
    lineHeight: lineHeight.snug,
    marginBottom: space.x5,
    maxWidth: '34ch'
  },
  title: {
    color: color.fg,
    fontFamily: font.display,
    fontSize: { default: 'clamp(40px, 7vw, 72px)' },
    fontWeight: fontWeight.regular,
    letterSpacing: letterSpacing.tighter,
    lineHeight: lineHeight.tight,
    marginBottom: space.x6
  }
})

export default styles
