import * as stylex from '@stylexjs/stylex'

import { media } from '~/styles/media.stylex'
import { color, font, fontSize, lineHeight, motion, radius, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  item: {
    backgroundColor: { ':hover': color.surface, default: 'transparent' },
    borderColor: { ':hover': color.borderAccent, default: color.border },
    borderRadius: radius.lg,
    borderStyle: 'solid',
    borderWidth: '1px',
    display: 'flex',
    flexDirection: 'column',
    gap: space.x2,
    padding: space.x5,
    transitionDuration: motion.fast,
    transitionProperty: 'background-color, border-color',
    transitionTimingFunction: motion.ease
  },
  label: {
    // Row rather than a text run: the arrow is now an icon beside the label,
    // and `next` reverses the pair so the arrow stays on the outer edge.
    alignItems: 'center',
    color: color.accent,
    display: 'inline-flex',
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    gap: space.x2
  },
  nav: {
    borderTopColor: color.border,
    borderTopStyle: 'solid',
    borderTopWidth: '1px',
    display: 'grid',
    gap: space.x4,
    gridTemplateColumns: { default: '1fr 1fr', [media.sm]: '1fr' },
    marginTop: space.x20,
    paddingTop: space.x10
  },
  next: {
    alignItems: 'flex-end',
    textAlign: 'right'
  },
  title: {
    color: color.fg,
    fontFamily: font.display,
    fontSize: fontSize.lg,
    lineHeight: lineHeight.snug
  }
})

export default styles
