import * as stylex from '@stylexjs/stylex'
import type { ReactNode } from 'react'

import { media } from '~/styles/media.stylex'
import { color, font, fontSize, letterSpacing, lineHeight, radius, space } from '~/styles/tokens.stylex'

const pulse = stylex.keyframes({
  '0%, 100%': { opacity: 1 },
  '50%': { opacity: 0.35 }
})

const styles = stylex.create({
  card: {
    width: '100%',
    maxWidth: '360px',
    padding: space.x5,
    backgroundColor: color.surface,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: color.border,
    borderRadius: radius.lg
  },
  label: {
    display: 'flex',
    alignItems: 'center',
    gap: space.x2,
    fontFamily: font.mono,
    fontSize: '10px',
    letterSpacing: letterSpacing.wider,
    textTransform: 'uppercase',
    color: color.textTertiary,
    marginBottom: space.x3
  },
  dot: {
    width: '6px',
    height: '6px',
    borderRadius: radius.full,
    backgroundColor: color.accent,
    animationName: { default: pulse, [media.reducedMotion]: 'none' },
    animationDuration: '2s',
    animationIterationCount: 'infinite'
  },
  body: {
    color: color.text,
    fontSize: fontSize.base,
    lineHeight: lineHeight.normal
  }
})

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
