import  { type ReactNode } from 'react'

import * as stylex from '@stylexjs/stylex'

import { layout, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  container: {
    marginInline: 'auto',
    maxWidth: layout.maxWidth,
    paddingInline: layout.gutter,
    width: '100%'
  },
  flush: {
    paddingInline: space.none
  },
  narrow: {
    maxWidth: layout.proseWidth
  }
})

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
