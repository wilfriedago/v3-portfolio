import * as stylex from '@stylexjs/stylex'

import styles from './stat.styles'

/** The single headline number on a work or project header. */
export function Stat({ number, label }: { number: string; label: string }) {
  return (
    <p {...stylex.props(styles.stat)}>
      <span {...stylex.props(styles.number)}>{number}</span>
      <span {...stylex.props(styles.label)}>{label}</span>
    </p>
  )
}
