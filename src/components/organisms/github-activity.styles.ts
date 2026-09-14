import * as stylex from '@stylexjs/stylex'

import { color, font, fontSize, letterSpacing, lineHeight, motion, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  all: {
    alignItems: 'center',
    color: { ':hover': color.accentHover, default: color.accent },
    display: 'inline-flex',
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    gap: space.x1,
    marginTop: space.x5,
    transitionDuration: motion.fast,
    transitionProperty: 'color',
    transitionTimingFunction: motion.ease
  },
  date: {
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs3,
    letterSpacing: letterSpacing.wide,
    whiteSpace: 'nowrap'
  },
  item: {
    alignItems: 'baseline',
    display: 'grid',
    gap: space.x3,
    gridTemplateColumns: 'max-content 1fr max-content'
  },
  kind: {
    color: color.fgSubtle
  },
  line: {
    color: color.fgMuted,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.snug,
    minWidth: 0
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.x4,
    listStyle: 'none',
    margin: 0,
    padding: 0
  },
  mark: {
    color: color.fgSubtle
  },
  repo: {
    color: { ':hover': color.accent, default: color.fg },
    transitionDuration: motion.fast,
    transitionProperty: 'color',
    transitionTimingFunction: motion.ease
  }
})

export default styles
