import { type ReactNode } from 'react'

import * as stylex from '@stylexjs/stylex'

import styles from './status-card.styles'

interface StatusCardProps {
  label: string
  children: ReactNode
}

export function StatusCard({ label, children }: StatusCardProps) {
  return (
    <aside aria-label={label} {...stylex.props(styles.card)}>
      <p {...stylex.props(styles.label)}>
        <span aria-hidden="true" {...stylex.props(styles.dot)} />
        {label}
      </p>
      <p {...stylex.props(styles.body)}>{children}</p>
    </aside>
  )
}
