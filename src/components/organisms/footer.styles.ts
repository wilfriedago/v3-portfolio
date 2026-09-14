import * as stylex from '@stylexjs/stylex'

import { media } from '~/styles/media.stylex'
import { color, font, fontSize, fontWeight, letterSpacing, lineHeight, motion, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  accent: {
    color: color.accent
  },
  bottom: {
    alignItems: { default: 'center', [media.sm]: 'flex-start' },
    borderTopColor: color.border,
    borderTopStyle: 'solid',
    borderTopWidth: '1px',
    color: color.fgSubtle,
    display: 'flex',
    flexDirection: { default: 'row', [media.sm]: 'column' },
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    gap: space.x4,
    justifyContent: 'space-between',
    marginTop: space.x16,
    paddingTop: space.x6
  },
  colophon: {
    alignItems: 'center',
    display: 'inline-flex',
    gap: space.x2
  },
  columnTitle: {
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs3,
    fontWeight: fontWeight.medium,
    letterSpacing: letterSpacing.wider,
    marginBottom: space.x4,
    textTransform: 'uppercase'
  },
  footer: {
    backgroundColor: color.bgSubtle,
    borderTopColor: color.border,
    borderTopStyle: 'solid',
    borderTopWidth: '1px',
    marginTop: space.x24,
    paddingBlock: space.x16
  },
  grid: {
    display: 'grid',
    gap: { default: space.x16, [media.md]: space.x10 },
    gridTemplateColumns: { default: '1.6fr 1fr 1fr', [media.md]: '1fr' }
  },
  link: {
    alignItems: 'center',
    color: { ':hover': color.accent, default: color.fgMuted },
    display: 'inline-flex',
    fontSize: fontSize.base,
    gap: space.x1,
    transitionDuration: motion.fast,
    transitionProperty: 'color',
    transitionTimingFunction: motion.ease
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.x3,
    listStyle: 'none',
    margin: 0,
    padding: 0
  },
  mark: {
    color: color.fgSubtle,
    height: '16px',
    width: '16px'
  },
  statement: {
    color: color.fgMuted,
    fontFamily: font.display,
    fontSize: { default: fontSize.xl, [media.sm]: fontSize.lg },
    letterSpacing: letterSpacing.tight,
    lineHeight: lineHeight.snug,
    maxWidth: '42ch'
  }
})

export default styles
