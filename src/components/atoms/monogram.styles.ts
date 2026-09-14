import * as stylex from '@stylexjs/stylex'

import { color, motion } from '~/styles/tokens.stylex'

const styles = stylex.create({
  bracket: {
    fill: 'none',
    stroke: 'currentColor',
    strokeLinecap: 'round',
    strokeWidth: 1.6
  },
  dot: {
    fill: 'currentColor'
  },
  mark: {
    color: color.accent,
    flexShrink: 0,
    height: '26px',
    transitionDuration: motion.base,
    transitionProperty: 'color, transform',
    transitionTimingFunction: motion.ease,
    width: '26px'
  }
})

export default styles
