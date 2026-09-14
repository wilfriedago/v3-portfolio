import * as stylex from '@stylexjs/stylex'

import { checkbox, motion } from '~/styles/tokens.stylex'

const styles = stylex.create({
  box: {
    alignItems: 'center',
    backgroundColor: checkbox.bg,
    blockSize: checkbox.size,
    borderColor: { ':hover': checkbox.borderHover, default: checkbox.border },
    borderRadius: checkbox.radius,
    borderStyle: 'solid',
    borderWidth: checkbox.borderWidth,
    display: 'inline-flex',
    flexShrink: 0,
    inlineSize: checkbox.size,
    justifyContent: 'center',
    padding: 0,
    transitionDuration: motion.fast,
    transitionProperty: 'color, background-color, border-color',
    transitionTimingFunction: motion.ease
  },

  boxChecked: {
    backgroundColor: checkbox.bgChecked,
    borderColor: checkbox.borderChecked,
    color: checkbox.fgChecked
  },

  boxInvalid: {
    borderColor: { ':hover': checkbox.borderInvalid, default: checkbox.borderInvalid }
  },

  disabled: {
    cursor: 'not-allowed',
    opacity: 'var(--disabled-opacity)'
  },

  indicator: {
    alignItems: 'center',
    display: 'inline-flex',
    // The tick is drawn at the box's size rather than the label's, so it fills
    // the box the same whatever text sits beside it.
    fontSize: checkbox.size,
    justifyContent: 'center'
  },

  label: {
    alignItems: 'center',
    color: 'inherit',
    cursor: 'pointer',
    display: 'inline-flex',
    gap: checkbox.gap
  },

  tick: {
    blockSize: '0.75em',
    inlineSize: '0.75em',
    strokeWidth: 3
  }
})

export default styles
