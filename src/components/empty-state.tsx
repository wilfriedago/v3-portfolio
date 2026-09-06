import * as stylex from '@stylexjs/stylex'

import { color, font, fontSize, radius, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  empty: {
    padding: space.x12,
    borderWidth: '1px',
    borderStyle: 'dashed',
    borderColor: color.border,
    borderRadius: radius.lg,
    fontFamily: font.mono,
    fontSize: fontSize.sm,
    color: color.textTertiary,
    textAlign: 'center'
  }
})

/** Shown when a collection is empty or a filter matches nothing. */
export function EmptyState({ children }: { children: string }) {
  return <p {...stylex.props(styles.empty)}>{children}</p>
}
