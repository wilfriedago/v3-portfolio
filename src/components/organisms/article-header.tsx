import { type ReactNode } from 'react'
import { ViewTransition } from 'react'

import * as stylex from '@stylexjs/stylex'

import { Text } from '~/components/atoms/text'

import styles from './article-header.styles'

interface ArticleHeaderProps {
  eyebrow: ReactNode
  title: string
  /** Pairs this heading with the card that opened it. */
  transitionName: string
  description?: ReactNode
  /** A WorkDiagram, boxed under the description. */
  diagram?: ReactNode
  /** Tags on the left, secondary links on the right. */
  meta?: ReactNode
  stat?: ReactNode
}

/** The masthead shared by work, project and notes detail pages. */
export function ArticleHeader({
  eyebrow,
  title,
  transitionName,
  description,
  diagram,
  meta,
  stat
}: ArticleHeaderProps) {
  return (
    <header {...stylex.props(styles.header)}>
      <Text variant="caption" as="div" style={styles.eyebrow}>
        {eyebrow}
      </Text>
      <ViewTransition name={transitionName} share="text-morph">
        <Text variant="heading1" style={styles.title}>
          {title}
        </Text>
      </ViewTransition>
      {description && (
        <Text variant="lead" style={styles.description}>
          {description}
        </Text>
      )}
      {diagram && <div {...stylex.props(styles.diagram)}>{diagram}</div>}
      {meta && <div {...stylex.props(styles.meta)}>{meta}</div>}
      {stat && <div {...stylex.props(styles.stat)}>{stat}</div>}
    </header>
  )
}
