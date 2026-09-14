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
  item: { alignItems: 'center', display: 'flex', gap: space.x3 },
  /** Every link in a track line shares one hover colour, whatever it points at. */
  link: {
    color: { ':hover': color.accent, default: 'inherit' },
    textDecorationLine: 'none',
    transitionDuration: motion.fast,
    transitionProperty: 'color',
    transitionTimingFunction: motion.ease
  },
  /*
   * A pointer target has to be at least 24px in each direction. These links are
   * small by design — a track title at 14px, an artist at 12px — so the box is
   * grown around the text rather than the text being made bigger: the widget
   * looks the same and the tap area clears WCAG 2.5.8.
   *
   * Applied separately from `link` because `title` sets `display: block` for
   * its ellipsis and is merged before it; a `display` on `link` would win and
   * take the truncation with it.
   */
  inlineTarget: {
    alignItems: 'center',
    display: 'inline-flex',
    minHeight: '24px'
  },
  list: { display: 'grid', gap: space.x3, listStyle: 'none', margin: 0, padding: 0 },
  /** The one thing on the page that says "right now". */
  /*
   * The placeholder shown while the first response is in flight.
   *
   * The sizing is not guessed. Each placeholder line reuses the very style the
   * text it stands in for uses — `title`, `titleLarge`, `artist` — and holds a
   * non-breaking space, so its line box is the real line box by construction
   * rather than by a pixel figure that drifts the next time a font size moves.
   * The visible bar is positioned out of flow inside it and therefore adds no
   * height at all. Loading and loaded measure the same, which is the only thing
   * a skeleton is actually for: this block sits far enough down `/now` to shove
   * the page under someone mid-read if it changed size.
   *
   * The shimmer is one opacity animation. `global.css` already flattens every
   * animation under `prefers-reduced-motion`, so there is no second query here.
   */
  placeholder: {
    animationDuration: '1.6s',
    animationIterationCount: 'infinite',
    animationName: stylex.keyframes({ '50%': { opacity: 0.45 } }),
    animationTimingFunction: motion.ease
  },
  /** Carries a real line box, with its text made invisible. */
  skeletonSlot: {
    color: 'transparent',
    position: 'relative',
    userSelect: 'none'
  },
  /** The bar itself: out of flow, so the slot's height is untouched. */
  skeletonBar: {
    backgroundColor: color.surfaceOverlay,
    borderRadius: radius.sm,
    insetBlock: '28%',
    insetInlineStart: 0,
    position: 'absolute'
  },
  skeletonBarWide: { width: '74%' },
  skeletonBarMedium: { width: '62%' },
  skeletonBarNarrow: { width: '38%' },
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
    alignItems: 'center',
    color: color.fg,
    display: 'block',
    fontSize: fontSize.sm,
    margin: 0,
    // See `inlineTarget`: the same 24px floor, kept compatible with the ellipsis.
    minHeight: '24px',
    maxWidth: '100%',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap'
  },
  titleLarge: { fontSize: fontSize.base }
})

export default styles
