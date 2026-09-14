import * as stylex from '@stylexjs/stylex'

import { button, motion } from '~/styles/tokens.stylex'

const styles = stylex.create({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: button.gap,
    borderRadius: button.radius,
    borderWidth: button.borderWidth,
    borderStyle: 'solid',
    fontFamily: button.fontFamily,
    fontSize: button.fontSize,
    whiteSpace: 'nowrap',
    textDecoration: 'none',
    cursor: 'pointer',
    transitionProperty: 'color, background-color, border-color, transform',
    transitionDuration: motion.fast,
    transitionTimingFunction: motion.ease,
    // Pressing gives a little; hovering does not move the target under the
    // Cursor, which would make a row of buttons feel unstable.
    transform: { ':active': 'translateY(1px)', default: 'none' }
  },

  // ---- Sizes ----
  sm: { fontSize: button.fontSizeSm, height: button.heightSm, paddingInline: button.paddingInlineSm },
  md: { height: button.heightMd, paddingInline: button.paddingInlineMd },
  lg: { height: button.heightLg, paddingInline: button.paddingInlineLg },

  // ---- Variants ----
  primary: {
    backgroundColor: { ':hover': button.primaryBgHover, default: button.primaryBg },
    borderColor: { ':hover': button.primaryBorderHover, default: button.primaryBorder },
    color: button.primaryFg
  },
  secondary: {
    backgroundColor: { ':hover': button.secondaryBgHover, default: button.secondaryBg },
    borderColor: { ':hover': button.secondaryBorderHover, default: button.secondaryBorder },
    color: button.secondaryFg
  },
  outline: {
    backgroundColor: { ':hover': button.outlineBgHover, default: button.outlineBg },
    borderColor: { ':hover': button.outlineBorderHover, default: button.outlineBorder },
    color: button.outlineFg
  },
  ghost: {
    backgroundColor: { ':hover': button.ghostBgHover, default: button.ghostBg },
    borderColor: button.ghostBorder,
    color: { ':hover': button.ghostFgHover, default: button.ghostFg }
  },

  fullWidth: { width: '100%' },

  disabled: {
    // `:disabled` never matches an anchor, so the state is styled from the class
    // And announced with aria-disabled.
    opacity: 'var(--disabled-opacity)',
    cursor: 'not-allowed',
    pointerEvents: 'none'
  }
})

export default styles
