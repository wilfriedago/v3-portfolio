import { type ReactNode } from 'react'

import * as stylex from '@stylexjs/stylex'

import { Link } from '~/i18n/navigation'

import styles from './badge.styles'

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
