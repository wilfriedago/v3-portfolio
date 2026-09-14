import * as stylex from '@stylexjs/stylex'

import { media } from '~/styles/media.stylex'
import { color, font, fontSize, layout, letterSpacing, lineHeight, motion, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  /** Wide: lifted out of the flow so the reading column stays where it is. */
  nav: {
    height: { default: '100%', [media.lg]: 'auto' },
    // Pulled into the gutter beside the 680px column, which is 220px wide at
    // the page's maximum width. Below that there is no gutter to pull into.
    left: { default: `calc(-1 * (200px + ${space.x10}))`, [media.lg]: 'auto' },
    marginBottom: { default: space.none, [media.lg]: space.x10 },
    position: { default: 'absolute', [media.lg]: 'static' },
    top: { default: 0, [media.lg]: 'auto' },
    width: { default: '200px', [media.lg]: 'auto' }
  },
  item: {
    margin: 0
  },
  label: {
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs3,
    letterSpacing: letterSpacing.wider,
    marginBottom: space.x3,
    textTransform: 'uppercase'
  },
  link: {
    color: { ':hover': color.fg, default: color.fgMuted },
    display: 'block',
    fontSize: fontSize.sm,
    lineHeight: lineHeight.snug,
    paddingBlock: space.x1,
    textDecorationLine: 'none',
    transitionDuration: motion.fast,
    transitionProperty: 'color',
    transitionTimingFunction: motion.ease
  },
  /** The section currently under the reading position. */
  linkActive: {
    color: color.accent
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.x1,
    listStyle: 'none',
    margin: 0,
    padding: 0
  },
  nested: {
    borderLeftColor: color.border,
    borderLeftStyle: 'solid',
    borderLeftWidth: '1px',
    marginLeft: space.x2,
    paddingLeft: space.x3
  },
  /** Wide: follows the reader down the article. Narrow: just sits at the top. */
  sticky: {
    maxHeight: { default: `calc(100vh - ${layout.navHeight} - ${space.x16})`, [media.lg]: 'none' },
    overflowY: { default: 'auto', [media.lg]: 'visible' },
    position: { default: 'sticky', [media.lg]: 'static' },
    top: { default: `calc(${layout.navHeight} + ${space.x8})`, [media.lg]: 'auto' }
  }
})

export default styles
