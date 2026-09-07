import { type ReactNode } from 'react'
import { ViewTransition } from 'react'

import * as stylex from '@stylexjs/stylex'

import { Text } from '~/components/atoms/text'

import { media } from '~/styles/media.stylex'
import { color, radius, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  description: {
    color: color.fgMuted,
    maxWidth: '62ch'
  },
  diagram: {
    backgroundColor: color.bgSubtle,
    borderColor: color.border,
    borderRadius: radius.lg,
    borderStyle: 'solid',
    borderWidth: '1px',
    marginTop: space.x8,
    padding: space.x6
  },
  eyebrow: {
    color: color.accent,
    marginBottom: space.x4
  },
  header: {
    borderBottomColor: color.border,
    borderBottomStyle: 'solid',
    borderBottomWidth: '1px',
    marginBottom: space.x12,
    paddingBottom: space.x8
  },
  meta: {
    alignItems: { default: 'center', [media.md]: 'flex-start' },
    display: 'flex',
    flexDirection: { default: 'row', [media.md]: 'column' },
    gap: space.x5,
    justifyContent: 'space-between',
    marginTop: space.x8
  },
  stat: {
    marginTop: space.x8
  },
  title: {
    color: color.fg,
    marginBottom: space.x5
  }
})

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
