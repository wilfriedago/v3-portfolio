import * as stylex from '@stylexjs/stylex'

import styles from './empty-state.styles'

/** Shown when a collection is empty or a filter matches nothing. */
export function EmptyState({ children }: { children: string }) {
  return <p {...stylex.props(styles.empty)}>{children}</p>
}
