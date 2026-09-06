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
  shell: {
    minHeight: '100svh',
    display: 'grid',
    placeItems: 'center',
    padding: space.x8
  },
  card: {
    width: 'min(100%, 560px)',
    padding: space.x10,
    backgroundColor: color.surface,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: color.border,
    borderRadius: radius.lg
  },
  eyebrow: {
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    color: color.critical,
    letterSpacing: letterSpacing.wider,
    textTransform: 'uppercase',
    marginBottom: space.x3
  },
  title: {
    fontFamily: font.display,
    fontWeight: fontWeight.regular,
    fontSize: 'clamp(28px, 5vw, 42px)',
    letterSpacing: letterSpacing.tighter,
    lineHeight: lineHeight.tight,
    color: color.text,
    marginBottom: space.x4
  },
  message: {
    color: color.textSecondary,
    marginBottom: space.x8
  },
  button: {
    fontFamily: font.mono,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: color.textInverse,
    backgroundColor: { default: color.accent, ':hover': color.accentBright },
    borderRadius: radius.sm,
    paddingBlock: space.x3,
    paddingInline: space.x5,
    transitionProperty: 'background-color',
    transitionDuration: motion.fast,
    transitionTimingFunction: motion.ease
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
