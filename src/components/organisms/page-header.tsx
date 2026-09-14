import { type ReactNode } from 'react'

import * as stylex from '@stylexjs/stylex'

import { Text } from '~/components/atoms/text'

import styles from './page-header.styles'

// Only layout and colour live here; the type comes from the named scale.

interface PageHeaderProps {
  /** Small monospace label above the title, e.g. "01 · Work". */
  eyebrow: string
  title: string
  titleId: string
  intro?: ReactNode
  /** Filters or other controls, rendered below the intro. */
  children?: ReactNode
}

/** The masthead shared by every index page. */
export function PageHeader({ eyebrow, title, titleId, intro, children }: PageHeaderProps) {
  return (
    <header {...stylex.props(styles.header)}>
      <Text variant="eyebrow" style={styles.eyebrow}>
        {eyebrow}
      </Text>
      <Text variant="heading1" id={titleId} style={styles.title}>
        {title}
      </Text>
      {intro && (
        <Text variant="lead" style={styles.intro}>
          {intro}
        </Text>
      )}
      {children && <div {...stylex.props(styles.children)}>{children}</div>}
    </header>
  )
}
