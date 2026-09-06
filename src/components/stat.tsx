import * as stylex from '@stylexjs/stylex'

import { color, font, fontSize, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  stat: {
    display: 'flex',
    alignItems: 'baseline',
    gap: space.x3
  },
  number: {
    fontFamily: font.display,
    fontSize: fontSize.xl3,
    color: color.accent
  },
  label: {
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    color: color.textTertiary
  }
})

/** The single headline number on a work or project header. */
export function Stat({ number, label }: { number: string; label: string }) {
  return (
    <p {...stylex.props(styles.stat)}>
      <span {...stylex.props(styles.number)}>{number}</span>
      <span {...stylex.props(styles.label)}>{label}</span>
    </p>
  )
}
