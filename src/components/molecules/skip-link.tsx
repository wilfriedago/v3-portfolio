import * as stylex from '@stylexjs/stylex'
import { useTranslations } from 'next-intl'

import styles from './skip-link.styles'

export function SkipLink() {
  const t = useTranslations('nav')

  return (
    <a href="#main" {...stylex.props(styles.skipLink)}>
      {t('skipToContent')}
    </a>
  )
}
