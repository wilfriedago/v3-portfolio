import * as stylex from '@stylexjs/stylex'
import { useTranslations } from 'next-intl'

import styles from './skip-link.styles'

/**
 * The `<main>` landmark's id, and the anchor this link targets.
 *
 * Exported from here rather than written out at both ends: the link pointed at
 * `#main` while the landmark was `#main-content` for as long as they were two
 * literals, so it silently jumped nowhere. Whatever renders the landmark
 * imports this.
 */
export const MAIN_CONTENT_ID = 'main-content'

export function SkipLink() {
  const t = useTranslations('nav')

  return (
    <a href={`#${MAIN_CONTENT_ID}`} {...stylex.props(styles.skipLink)}>
      {t('skipToContent')}
    </a>
  )
}
