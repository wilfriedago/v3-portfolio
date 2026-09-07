import * as stylex from '@stylexjs/stylex'

import { color, font, fontSize, radius, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  empty: {
    borderColor: color.border,
    borderRadius: radius.lg,
    borderStyle: 'dashed',
    borderWidth: '1px',
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.sm,
    padding: space.x12,
    textAlign: 'center'
  }
})

/** Shown when a collection is empty or a filter matches nothing. */
export function EmptyState({ children }: { children: string }) {
  return <p {...stylex.props(styles.empty)}>{children}</p>
}
