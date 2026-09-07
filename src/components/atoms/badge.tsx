import  { type ReactNode } from 'react'

import * as stylex from '@stylexjs/stylex'

import { Link } from '~/i18n/navigation'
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

interface BadgeProps {
  children: ReactNode
  /** Turns the badge into a link; without it the badge is inert text. */
  href?: string
  shape?: 'pill' | 'square'
  sx?: stylex.StyleXStyles
}

/** A small chip: a tag, a status, a technology. */
export function Badge({ children, href, shape = 'pill', sx }: BadgeProps) {
  const applied = stylex.props(
    styles.base,
    shape === 'square' && styles.square,
    Boolean(href) && styles.interactive,
    sx
  )

  return href ? (
    <Link href={href} {...applied}>
      {children}
    </Link>
  ) : (
    <span {...applied}>{children}</span>
  )
}
