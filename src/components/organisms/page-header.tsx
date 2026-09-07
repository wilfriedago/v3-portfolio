import  { type ReactNode } from 'react'

import * as stylex from '@stylexjs/stylex'

import { Text } from '~/components/atoms/text'

import { media } from '~/styles/media.stylex'
import { color, space } from '~/styles/tokens.stylex'

// Only layout and colour live here; the type comes from the named scale.
const styles = stylex.create({
  children: {
    marginTop: space.x8
  },
  eyebrow: {
    color: color.accent,
    marginBottom: space.x4
  },
  header: {
    marginBottom: { default: space.x16, [media.md]: space.x12 }
  },
  intro: {
    color: color.fgMuted,
    maxWidth: '62ch'
  },
  title: {
    color: color.fg,
    marginBottom: space.x5
  }
})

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
      {intro ? (
        <Text variant="lead" style={styles.intro}>
          {intro}
        </Text>
      ) : null}
      {children ? <div {...stylex.props(styles.children)}>{children}</div> : null}
    </header>
  )
}
