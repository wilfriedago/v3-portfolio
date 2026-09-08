import { type ReactNode } from 'react'

import * as stylex from '@stylexjs/stylex'
import { ArrowRightIcon } from 'lucide-react'

import { Link } from '~/i18n/navigation'
import { icon } from '~/styles/icon'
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
    backgroundColor: color.surface,
    borderColor: color.border,
    borderRadius: radius.xl,
    borderStyle: 'solid',
    borderWidth: '1px',
    display: 'grid',
    gap: { default: space.x12, [media.md]: space.x8 },
    gridTemplateColumns: { default: '1fr 2fr', [media.md]: '1fr' },
    padding: { default: space.x12, [media.md]: space.x8 }
  },
  date: {
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs
  },
  footerLink: {
    color: { ':hover': color.accentHover, default: color.accent },
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    transitionDuration: motion.fast,
    transitionProperty: 'color',
    transitionTimingFunction: motion.ease
  },
  heading: {
    color: color.fg,
    fontFamily: font.display,
    fontSize: fontSize.xl2,
    fontWeight: fontWeight.regular,
    letterSpacing: letterSpacing.tight,
    marginBottom: space.x3
  },
  italic: {
    color: color.accent,
    fontStyle: 'italic'
  },
  item: {
    alignItems: 'baseline',
    borderBottomColor: color.border,
    borderBottomStyle: 'solid',
    // The rule between rows, so the last one does not draw a line under the
    // card. A condition per property: a top-level `:last-child` block is the
    // pre-0.5 syntax, which StyleX still compiles but has deprecated.
    borderBottomWidth: { ':last-child': 0, default: '1px' },
    display: 'grid',
    gap: { default: space.x5, [media.md]: space.x1 },
    gridTemplateColumns: { default: '110px 1fr', [media.md]: '1fr' },
    paddingBottom: { ':last-child': 0, default: space.x5 }
  },
  label: {
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    letterSpacing: letterSpacing.wider,
    textTransform: 'uppercase'
  },
  left: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.x8,
    justifyContent: 'space-between'
  },
  list: {
    display: 'grid',
    gap: space.x5,
    listStyle: 'none',
    margin: 0,
    padding: 0
  },
  value: {
    color: color.fg,
    fontSize: fontSize.base,
    lineHeight: lineHeight.normal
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
        {footerLink && (
          <Link href={footerLink.href} {...stylex.props(styles.footerLink)}>
            {footerLink.label} <ArrowRightIcon aria-hidden="true" {...stylex.props(icon.inline)} />
          </Link>
        )}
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
