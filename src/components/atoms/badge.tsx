import * as stylex from '@stylexjs/stylex'
import type { ReactNode } from 'react'

import { Link } from '~/i18n/navigation'
import { badge, motion, radius } from '~/styles/tokens.stylex'

const styles = stylex.create({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    paddingBlock: badge.paddingBlock,
    paddingInline: badge.paddingInline,
    borderRadius: badge.radius,
    fontFamily: 'var(--font-mono)',
    fontSize: badge.fontSize,
    whiteSpace: 'nowrap',
    textDecoration: 'none',
    backgroundColor: badge.bg,
    color: badge.fg
  },
  /** Square-ish, for dense technology lists where pills read as too playful. */
  square: {
    borderRadius: radius.sm
  },
  interactive: {
    backgroundColor: { default: badge.bg, ':hover': badge.bgHover },
    color: { default: badge.fg, ':hover': badge.fgHover },
    transitionProperty: 'color, background-color',
    transitionDuration: motion.fast,
    transitionTimingFunction: motion.ease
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
