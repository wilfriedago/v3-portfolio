import * as stylex from '@stylexjs/stylex'

import { color, motion } from '~/styles/tokens.stylex'

const styles = stylex.create({
  mark: {
    width: '26px',
    height: '26px',
    flexShrink: 0,
    color: color.accent,
    transitionProperty: 'color, transform',
    transitionDuration: motion.base,
    transitionTimingFunction: motion.ease
  },
  bracket: {
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round',
    fill: 'none'
  },
  dot: {
    fill: 'currentColor'
  }
})

interface MonogramProps {
  style?: stylex.StyleXStyles
}

/**
 * The site's mark: a square bracket pair around a centre dot — a cursor
 * resting inside a frame. Deliberately abstract so it reads at 16px in the nav
 * and at 200px on an Open Graph card.
 */
export function Monogram({ style }: MonogramProps) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" {...stylex.props(styles.mark, style)}>
      <path d="M11 5 H5 V27 H11" {...stylex.props(styles.bracket)} />
      <path d="M21 5 H27 V27 H21" {...stylex.props(styles.bracket)} />
      <circle cx="16" cy="16" r="3.1" {...stylex.props(styles.dot)} />
    </svg>
  )
}
