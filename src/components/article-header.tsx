import * as stylex from '@stylexjs/stylex'
import type { ReactNode } from 'react'

import { media } from '~/styles/media.stylex'
import { color, font, fontSize, fontWeight, letterSpacing, lineHeight, radius, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  header: {
    marginBottom: space.x12,
    paddingBottom: space.x8,
    borderBottomWidth: '1px',
    borderBottomStyle: 'solid',
    borderBottomColor: color.border
  },
  eyebrow: {
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    letterSpacing: letterSpacing.wide,
    color: color.accent,
    marginBottom: space.x4
  },
  title: {
    fontFamily: font.display,
    fontSize: { default: 'clamp(30px, 5vw, 46px)' },
    fontWeight: fontWeight.regular,
    letterSpacing: letterSpacing.tighter,
    lineHeight: lineHeight.tight,
    color: color.text,
    marginBottom: space.x5
  },
  description: {
    fontSize: fontSize.lg,
    lineHeight: lineHeight.relaxed,
    color: color.textSecondary,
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
      <div {...stylex.props(styles.eyebrow)}>{eyebrow}</div>
      <h1 {...stylex.props(styles.title)}>{title}</h1>
      {description && <p {...stylex.props(styles.description)}>{description}</p>}
      {diagram && <div {...stylex.props(styles.diagram)}>{diagram}</div>}
      {meta && <div {...stylex.props(styles.meta)}>{meta}</div>}
      {stat && <div {...stylex.props(styles.stat)}>{stat}</div>}
    </header>
  )
}
