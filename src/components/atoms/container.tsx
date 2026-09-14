import { type ReactNode } from 'react'

import * as stylex from '@stylexjs/stylex'

import styles from './container.styles'

interface ContainerProps {
  children: ReactNode
  /** Constrain to reading width instead of the full page width. */
  narrow?: boolean
  /** Drop the horizontal gutter, for containers nested inside another. */
  flush?: boolean
  style?: stylex.StyleXStyles
}

/** The one place the page's horizontal rhythm is defined. */
export function Container({ children, narrow, flush, style }: ContainerProps) {
  return (
    <div {...stylex.props(styles.container, narrow && styles.narrow, flush && styles.flush, style)}>{children}</div>
  )
}
