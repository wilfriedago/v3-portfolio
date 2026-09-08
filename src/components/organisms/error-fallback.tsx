'use client'

import * as stylex from '@stylexjs/stylex'
import { useTranslations } from 'next-intl'

import {
  color,
  font,
  fontSize,
  fontWeight,
  letterSpacing,
  lineHeight,
  motion,
  radius,
  space
} from '~/styles/tokens.stylex'

const styles = stylex.create({
  button: {
    backgroundColor: { ':hover': color.accentHover, default: color.accent },
    borderRadius: radius.sm,
    color: color.fgOnAccent,
    fontFamily: font.mono,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    paddingBlock: space.x3,
    paddingInline: space.x5,
    transitionDuration: motion.fast,
    transitionProperty: 'background-color',
    transitionTimingFunction: motion.ease
  },
  card: {
    backgroundColor: color.surface,
    borderColor: color.border,
    borderRadius: radius.lg,
    borderStyle: 'solid',
    borderWidth: '1px',
    padding: space.x10,
    width: 'min(100%, 560px)'
  },
  eyebrow: {
    color: color.error,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    letterSpacing: letterSpacing.wider,
    marginBottom: space.x3,
    textTransform: 'uppercase'
  },
  message: {
    color: color.fgMuted,
    marginBottom: space.x8
  },
  shell: {
    display: 'grid',
    minHeight: '100svh',
    padding: space.x8,
    placeItems: 'center'
  },
  title: {
    color: color.fg,
    fontFamily: font.display,
    fontSize: 'clamp(28px, 5vw, 42px)',
    fontWeight: fontWeight.regular,
    letterSpacing: letterSpacing.tighter,
    lineHeight: lineHeight.tight,
    marginBottom: space.x4
  }
})

interface ErrorFallbackProps {
  error: Error
  resetErrorBoundary: () => void
}

export function ErrorFallback({ error, resetErrorBoundary }: ErrorFallbackProps) {
  const t = useTranslations('error')
  const message = error.message || t('fallback')

  return (
    <div {...stylex.props(styles.shell)}>
      <section role="alert" aria-labelledby="error-title" {...stylex.props(styles.card)}>
        <p {...stylex.props(styles.eyebrow)}>{t('eyebrow')}</p>
        <h1 id="error-title" {...stylex.props(styles.title)}>
          {t('title')}
        </h1>
        <p {...stylex.props(styles.message)}>{message}</p>
        <button type="button" onClick={resetErrorBoundary} {...stylex.props(styles.button)}>
          {t('retry')}
        </button>
      </section>
    </div>
  )
}
