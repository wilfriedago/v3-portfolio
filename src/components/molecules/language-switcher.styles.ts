import * as stylex from '@stylexjs/stylex'

import { layer } from '~/styles/layers.stylex'
import { color, font, fontSize, motion, radius, shadow, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  chevron: {
    color: color.fgSubtle
  },
  indicator: {
    // Holds the checkmark's column whether or not this item is the selected
    // one, so labels line up down the list.
    alignItems: 'center',
    color: color.accent,
    display: 'inline-flex',
    inlineSize: fontSize.xs,
    justifyContent: 'center'
  },
  item: {
    alignItems: 'center',
    borderRadius: radius.md,
    color: color.fgMuted,
    cursor: 'default',
    display: 'flex',
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    gap: space.x2,
    paddingBlock: space.x2,
    paddingInline: space.x3,
    userSelect: 'none'
  },
  /* Base UI highlights with the pointer *and* the keyboard, so this cannot be
     a `:hover` rule — it comes from the item's own state instead. */
  itemHighlighted: {
    backgroundColor: color.surfaceOverlay,
    color: color.fg
  },
  itemSelected: {
    color: color.accent
  },
  popup: {
    backgroundColor: color.surfaceRaised,
    borderColor: color.border,
    borderRadius: radius.lg,
    borderStyle: 'solid',
    borderWidth: '1px',
    boxShadow: shadow.lg,
    minInlineSize: '140px',
    outline: 'none',
    padding: space.x2
  },
  positioner: {
    // The popup is portalled to the end of the body, so it sits outside the
    // nav's stacking context and has to out-rank the bar it drops out of
    // (`nav.tsx` names itself 500). The positioner is the element that carries
    // the fixed position, so the ranking belongs here rather than on the popup.
    zIndex: layer.popover
  },
  trigger: {
    alignItems: 'center',
    backgroundColor: { ':hover': color.surface, default: 'transparent' },
    borderColor: { ':hover': color.border, default: 'transparent' },
    borderRadius: radius.md,
    borderStyle: 'solid',
    borderWidth: '1px',
    color: { ':hover': color.fg, default: color.fgMuted },
    cursor: 'pointer',
    display: 'inline-flex',
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    gap: space.x2,
    paddingBlock: space.x2,
    paddingInline: space.x3,
    transitionDuration: motion.fast,
    transitionProperty: 'color, background-color, border-color',
    transitionTimingFunction: motion.ease
  }
})

export default styles
