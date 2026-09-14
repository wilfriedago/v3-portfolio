import * as stylex from '@stylexjs/stylex'

import { color, font, fontSize, motion, radius, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  button: {
    alignItems: 'center',
    backgroundColor: { ':hover': color.surfaceRaised, default: color.surface },
    borderColor: { ':hover': color.borderStrong, default: color.border },
    borderRadius: radius.md,
    borderStyle: 'solid',
    borderWidth: '1px',
    color: { ':hover': color.fg, default: color.fgMuted },
    cursor: 'pointer',
    display: 'inline-flex',
    fontFamily: font.mono,
    fontSize: fontSize.xs3,
    justifyContent: 'center',
    padding: space.x2,
    position: 'absolute',
    right: space.x3,
    top: space.x3,
    transitionDuration: motion.fast,
    transitionProperty: 'color, background-color, border-color, opacity',
    transitionTimingFunction: motion.ease
  },
  copied: {
    color: color.accent
  },
  wrapper: {
    position: 'relative'
  }
})

export default styles
