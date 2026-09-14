import * as stylex from '@stylexjs/stylex'

import { color, font, fontSize, letterSpacing, motion, radius, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  bar: {
    backgroundColor: color.accentSurface,
    borderRadius: radius.full,
    // Under both columns: the name and the figure share the row above it.
    // Split, because StyleX takes no multi-value shorthand.
    gridColumnEnd: '-1',
    gridColumnStart: '1',
    height: '4px',
    overflow: 'hidden'
  },
  /** Dynamic, because the width *is* the datum. */
  fill: (percent: number) => ({
    backgroundColor: color.accent,
    borderRadius: radius.full,
    display: 'block',
    height: '100%',
    transitionDuration: motion.slow,
    transitionProperty: 'width',
    width: `${percent}%`
  }),
  footer: {
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    marginTop: space.x4
  },
  language: {
    display: 'grid',
    gap: space.x2,
    gridTemplateColumns: '1fr max-content',
    placeItems: 'baseline stretch'
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.x3,
    listStyle: 'none',
    margin: 0,
    padding: 0
  },
  name: {
    color: color.fg,
    fontSize: fontSize.sm
  },
  percent: {
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    letterSpacing: letterSpacing.wide
  },
  stale: {
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs3,
    marginTop: space.x2
  }
})

export default styles
