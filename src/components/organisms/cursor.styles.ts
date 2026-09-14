import * as stylex from '@stylexjs/stylex'

import { layer } from '~/styles/layers.stylex'
import { color, motion } from '~/styles/tokens.stylex'

const styles = stylex.create({
  bracket: {
    borderColor: color.fgMuted,
    borderStyle: 'solid',
    borderWidth: 0,
    inset: 0,
    position: 'absolute',
    transitionDuration: motion.fast,
    transitionProperty: 'border-color',
    transitionTimingFunction: motion.ease
  },
  corner: {
    height: '11px',
    left: 0,
    opacity: 0,
    pointerEvents: 'none',
    position: 'fixed',
    top: 0,
    transitionDuration: motion.base,
    transitionProperty: 'opacity',
    transitionTimingFunction: motion.ease,
    // Pinned out of the page snapshot; see view-transitions.css. The name has
    // to be unique per element, so each corner carries its own below and they
    // share this class for the CSS to freeze all four in one rule.
    viewTransitionClass: 'persistent-cursor-corner',
    width: '11px',
    willChange: 'transform',
    zIndex: layer.cursor
  },
  cornerNe: { viewTransitionName: 'persistent-cursor-ne' },
  cornerNw: { viewTransitionName: 'persistent-cursor-nw' },
  cornerSe: { viewTransitionName: 'persistent-cursor-se' },
  cornerSw: { viewTransitionName: 'persistent-cursor-sw' },
  dot: {
    backgroundColor: color.accent,
    borderRadius: '999px',
    height: '4px',
    left: 0,
    opacity: 0,
    pointerEvents: 'none',
    position: 'fixed',
    top: 0,
    transitionDuration: motion.fast,
    transitionProperty: 'opacity',
    transitionTimingFunction: motion.ease,
    // Pinned out of the page snapshot; see view-transitions.css.
    viewTransitionName: 'persistent-cursor-dot',
    width: '4px',
    willChange: 'transform',
    zIndex: layer.cursor
  },
  ne: { borderRightWidth: '1.5px', borderTopWidth: '1.5px' },
  nw: { borderLeftWidth: '1.5px', borderTopWidth: '1.5px' },
  se: { borderBottomWidth: '1.5px', borderRightWidth: '1.5px' },
  sw: { borderBottomWidth: '1.5px', borderLeftWidth: '1.5px' }
})

export default styles
