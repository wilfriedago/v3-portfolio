import * as stylex from '@stylexjs/stylex'
import type { ReactNode } from 'react'

import { Text } from '~/components/atoms/text'
import { media } from '~/styles/media.stylex'
import { color, radius, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  header: {
    marginBottom: space.x12,
    paddingBottom: space.x8,
    borderBottomWidth: '1px',
    borderBottomStyle: 'solid',
    borderBottomColor: color.border
  },
  eyebrow: {
    color: color.accent,
    marginBottom: space.x4
  },
  title: {
    color: color.fg,
    marginBottom: space.x5
  },
  description: {
    color: color.fgMuted,
    maxWidth: '62ch'
  },
  diagram: {
    marginTop: space.x8,
    padding: space.x6,
    borderRadius: radius.lg,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: color.border,
    backgroundColor: color.bgSubtle
  },
  meta: {
    marginTop: space.x8,
    display: 'flex',
    flexDirection: { default: 'row', [media.md]: 'column' },
    alignItems: { default: 'center', [media.md]: 'flex-start' },
    justifyContent: 'space-between',
    gap: space.x5
  },
  stat: {
    marginTop: space.x8
  }
})

interface ArticleHeaderProps {
  eyebrow: ReactNode
  title: string
  description?: ReactNode
  /** A WorkDiagram, boxed under the description. */
  diagram?: ReactNode
  /** Tags on the left, secondary links on the right. */
  meta?: ReactNode
  stat?: ReactNode
}

/** The masthead shared by work, project and writing detail pages. */
export function ArticleHeader({ eyebrow, title, description, diagram, meta, stat }: ArticleHeaderProps) {
  return (
    <header {...stylex.props(styles.header)}>
      <Text variant="caption" as="div" style={styles.eyebrow}>
        {eyebrow}
      </Text>
      <Text variant="heading1" style={styles.title}>
        {title}
      </Text>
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
