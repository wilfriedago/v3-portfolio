import * as stylex from '@stylexjs/stylex'

import { badge, motion, radius } from '~/styles/tokens.stylex'

const styles = stylex.create({
  base: {
    alignItems: 'center',
    backgroundColor: badge.bg,
    borderRadius: badge.radius,
    color: badge.fg,
    display: 'inline-flex',
    fontFamily: 'var(--font-mono)',
    fontSize: badge.fontSize,
    paddingBlock: badge.paddingBlock,
    paddingInline: badge.paddingInline,
    textDecoration: 'none',
    whiteSpace: 'nowrap'
  },
  interactive: {
    backgroundColor: { ':hover': badge.bgHover, default: badge.bg },
    color: { ':hover': badge.fgHover, default: badge.fg },
    transitionDuration: motion.fast,
    transitionProperty: 'color, background-color',
    transitionTimingFunction: motion.ease
  },
  /** Square-ish, for dense technology lists where pills read as too playful. */
  square: {
    borderRadius: radius.sm
  }
})

export default styles
