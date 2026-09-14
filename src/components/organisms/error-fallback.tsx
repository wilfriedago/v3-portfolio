'use client'

import * as stylex from '@stylexjs/stylex'
import { useTranslations } from 'next-intl'

import styles from './error-fallback.styles'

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
