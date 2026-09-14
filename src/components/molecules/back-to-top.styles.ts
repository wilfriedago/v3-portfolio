import * as stylex from '@stylexjs/stylex'

import { layer } from '~/styles/layers.stylex'
import { media } from '~/styles/media.stylex'
import { button, color, motion, shadow, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  button: {
    alignItems: 'center',
    backgroundColor: { ':hover': color.surfaceOverlay, default: color.surfaceRaised },
    borderColor: { ':hover': color.accentBorder, default: color.border },
    borderRadius: button.radius,
    borderStyle: 'solid',
    borderWidth: '1px',
    bottom: { default: space.x8, [media.sm]: space.x4 },
    boxShadow: shadow.md,
    color: { ':hover': color.accent, default: color.fgMuted },
    display: 'inline-flex',
    height: '44px',
    justifyContent: 'center',
    position: 'fixed',
    right: { default: space.x8, [media.sm]: space.x4 },
    transitionDuration: motion.base,
    transitionProperty: 'opacity, transform, background-color, border-color, color',
    // Pinned out of the page snapshot; see view-transitions.css.
    viewTransitionName: 'persistent-back-to-top',
    transitionTimingFunction: motion.ease,
    width: '44px',
    zIndex: layer.backToTop
  },
  // Hidden until scrolled; never intercepts clicks while invisible.
  hidden: {
    opacity: 0,
    pointerEvents: 'none',
    transform: { default: 'translateY(10px)', [media.reducedMotion]: 'none' }
  },
  visible: {
    opacity: 1,
    pointerEvents: 'auto',
    transform: 'none'
  },
  icon: {
    // Lucide renders fill, stroke and the linecaps itself; only the size and a
    // slightly lighter weight than its default are ours.
    height: '18px',
    strokeWidth: 1.8,
    width: '18px'
  }
})

export default styles
