import * as stylex from '@stylexjs/stylex'
import type { ReactNode } from 'react'

import { media } from '~/styles/media.stylex'
import { color, font, fontSize, fontWeight, letterSpacing, lineHeight, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  header: {
    marginBottom: { default: space.x16, [media.md]: space.x12 }
  },
  eyebrow: {
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    letterSpacing: letterSpacing.wider,
    textTransform: 'uppercase',
    color: color.accent,
    marginBottom: space.x4
  },
  title: {
    fontFamily: font.display,
    fontSize: { default: 'clamp(34px, 6vw, 56px)' },
    fontWeight: fontWeight.regular,
    letterSpacing: letterSpacing.tighter,
    lineHeight: lineHeight.tight,
    color: color.text,
    marginBottom: space.x5
  },
  intro: {
    fontSize: fontSize.lg,
    color: color.textSecondary,
    maxWidth: '62ch'
  },
  children: {
    marginTop: space.x8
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
      <p {...stylex.props(styles.eyebrow)}>{eyebrow}</p>
      <h1 id={titleId} {...stylex.props(styles.title)}>
        {title}
      </h1>
      {intro ? <p {...stylex.props(styles.intro)}>{intro}</p> : null}
      {children ? <div {...stylex.props(styles.children)}>{children}</div> : null}
    </header>
  )
}
