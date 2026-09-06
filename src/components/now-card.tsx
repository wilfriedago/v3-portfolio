import * as stylex from '@stylexjs/stylex'
import type { ReactNode } from 'react'
import { Link } from '~/i18n/navigation'

import { media } from '~/styles/media.stylex'
import {
  color,
  font,
  fontSize,
  fontWeight,
  letterSpacing,
  lineHeight,
  motion,
  radius,
  space
} from '~/styles/tokens.stylex'

const styles = stylex.create({
  card: {
    display: 'grid',
    gridTemplateColumns: { default: '1fr 2fr', [media.md]: '1fr' },
    gap: { default: space.x12, [media.md]: space.x8 },
    padding: { default: space.x12, [media.md]: space.x8 },
    backgroundColor: color.surface,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: color.border,
    borderRadius: radius.xl
  },
  left: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    gap: space.x8
  },
  heading: {
    fontFamily: font.display,
    fontSize: fontSize.xl2,
    fontWeight: fontWeight.regular,
    letterSpacing: letterSpacing.tight,
    color: color.text,
    marginBottom: space.x3
  },
  italic: {
    fontStyle: 'italic',
    color: color.accent
  },
  date: {
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    color: color.textTertiary
  },
  list: {
    display: 'grid',
    gap: space.x5,
    listStyle: 'none',
    margin: 0,
    padding: 0
  },
  item: {
    display: 'grid',
    gridTemplateColumns: { default: '110px 1fr', [media.md]: '1fr' },
    gap: { default: space.x5, [media.md]: space.x1 },
    alignItems: 'baseline',
    paddingBottom: space.x5,
    borderBottomWidth: '1px',
    borderBottomStyle: 'solid',
    borderBottomColor: color.border,
    ':last-child': {
      paddingBottom: 0,
      borderBottomWidth: 0
    }
  },
  label: {
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    color: color.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: letterSpacing.wider
  },
  value: {
    color: color.text,
    fontSize: fontSize.base,
    lineHeight: lineHeight.normal
  },
  footerLink: {
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    color: { default: color.accent, ':hover': color.accentBright },
    transitionProperty: 'color',
    transitionDuration: motion.fast,
    transitionTimingFunction: motion.ease
  }
})

export interface NowEntry {
  label: string
  value: ReactNode
}

interface NowCardProps {
  headingPrefix: string
  headingAccent: string
  date: string
  entries: NowEntry[]
  footerLink?: { href: string; label: string }
}

export function NowCard({ headingPrefix, headingAccent, date, entries, footerLink }: NowCardProps) {
  return (
    <article {...stylex.props(styles.card)}>
      <div {...stylex.props(styles.left)}>
        <div>
          <h2 {...stylex.props(styles.heading)}>
            {headingPrefix} <span {...stylex.props(styles.italic)}>{headingAccent}</span>
          </h2>
          <p {...stylex.props(styles.date)}>{date}</p>
        </div>
        {footerLink ? (
          <Link href={footerLink.href} {...stylex.props(styles.footerLink)}>
            {footerLink.label} →
          </Link>
        ) : null}
      </div>

      <ul {...stylex.props(styles.list)}>
        {entries.map((entry) => (
          <li key={entry.label} {...stylex.props(styles.item)}>
            <span {...stylex.props(styles.label)}>{entry.label}</span>
            <span {...stylex.props(styles.value)}>{entry.value}</span>
          </li>
        ))}
      </ul>
    </article>
  )
}
