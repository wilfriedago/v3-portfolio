import * as stylex from '@stylexjs/stylex'

import { color, font, fontSize, letterSpacing, motion, radius, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  artLink: {
    borderRadius: radius.sm,
    display: 'block',
    flexShrink: 0,
    opacity: { ':hover': 0.82, default: 1 },
    transitionDuration: motion.fast,
    transitionProperty: 'opacity',
    transitionTimingFunction: motion.ease
  },
  /** Larger than the rows below it: this is the one being listened to. */
  artPlaying: {
    backgroundColor: color.surfaceOverlay,
    borderColor: color.border,
    borderRadius: radius.md,
    borderStyle: 'solid',
    borderWidth: '1px',
    display: 'block',
    flexShrink: 0,
    height: '72px',
    objectFit: 'cover',
    width: '72px'
  },
  artRecent: {
    backgroundColor: color.surfaceOverlay,
    borderColor: color.border,
    borderRadius: radius.sm,
    borderStyle: 'solid',
    borderWidth: '1px',
    display: 'block',
    flexShrink: 0,
    height: '40px',
    objectFit: 'cover',
    width: '40px'
  },
  artist: {
    color: color.fgSubtle,
    fontSize: fontSize.xs,
    margin: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap'
  },
  bar: {
    backgroundColor: color.accentSurface,
    borderRadius: radius.full,
    height: '3px',
    marginTop: space.x3,
    overflow: 'hidden'
  },
  caption: {
    alignItems: 'center',
    color: color.fgSubtle,
    display: 'flex',
    fontFamily: font.mono,
    fontSize: fontSize.xs3,
    gap: space.x2,
    letterSpacing: letterSpacing.wide,
    marginBlock: `0 ${space.x3}`,
    textTransform: 'uppercase'
  },
  /** The track playing now, given the room to be read first. */
  current: { alignItems: 'center', display: 'flex', gap: space.x4 },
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
  item: { alignItems: 'center', display: 'flex', gap: space.x3 },
  /** Every link in a track line shares one hover colour, whatever it points at. */
  link: {
    color: { ':hover': color.accent, default: 'inherit' },
    textDecorationLine: 'none',
    transitionDuration: motion.fast,
    transitionProperty: 'color',
    transitionTimingFunction: motion.ease
  },
  list: { display: 'grid', gap: space.x3, listStyle: 'none', margin: 0, padding: 0 },
  /** The one thing on the page that says "right now". */
  pulse: {
    animationDuration: '2s',
    animationIterationCount: 'infinite',
    animationName: stylex.keyframes({ '50%': { opacity: 0.25 } }),
    backgroundColor: color.accent,
    borderRadius: radius.full,
    display: 'inline-block',
    flexShrink: 0,
    height: '6px',
    width: '6px'
  },
  root: { display: 'grid', gap: space.x6 },
  /**
   * Keeps a long title from widening the row instead of being clipped by it.
   *
   * `minWidth: 0` is what lets it: a flex item refuses to shrink below its
   * content by default, so without this the title would push the artwork out
   * of the row rather than end in an ellipsis.
   */
  text: { display: 'block', minWidth: 0, overflow: 'hidden' },
  /**
   * `display: block` is load-bearing, not decoration.
   *
   * This lands on an `<a>`, and `overflow`/`text-overflow` are ignored on an
   * inline box — the title would run straight past its row rather than end in
   * an ellipsis. The artist line never had the problem because it is a `<p>`,
   * which is already a block.
   */
  title: {
    color: color.fg,
    display: 'block',
    fontSize: fontSize.sm,
    margin: 0,
    maxWidth: '100%',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap'
  },
  titleLarge: { fontSize: fontSize.base }
})

export default styles
