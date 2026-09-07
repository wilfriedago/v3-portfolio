import  { type ReactNode } from 'react'

import * as stylex from '@stylexjs/stylex'

import { media } from '~/styles/media.stylex'
import { color, font, fontSize, letterSpacing, lineHeight, radius, space } from '~/styles/tokens.stylex'

const pulse = stylex.keyframes({
    '0%, 100%': { opacity: 1 },
    '50%': { opacity: 0.35 }
  }),
  styles = stylex.create({
    body: {
      color: color.fg,
      fontSize: fontSize.base,
      lineHeight: lineHeight.normal
    },
    card: {
      backgroundColor: color.surface,
      borderColor: color.border,
      borderRadius: radius.lg,
      borderStyle: 'solid',
      borderWidth: '1px',
      maxWidth: '360px',
      padding: space.x5,
      width: '100%'
    },
    dot: {
      animationDuration: '2s',
      animationIterationCount: 'infinite',
      animationName: { default: pulse, [media.reducedMotion]: 'none' },
      backgroundColor: color.accent,
      borderRadius: radius.full,
      height: '6px',
      width: '6px'
    },
    label: {
      alignItems: 'center',
      color: color.fgSubtle,
      display: 'flex',
      fontFamily: font.mono,
      fontSize: fontSize.xs3,
      gap: space.x2,
      letterSpacing: letterSpacing.wider,
      marginBottom: space.x3,
      textTransform: 'uppercase'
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
