import { type ReactNode } from 'react'

import * as stylex from '@stylexjs/stylex'
import { ArrowRightIcon } from 'lucide-react'

import { Link } from '~/i18n/navigation'
import { icon } from '~/styles/icon'

import styles from './now-card.styles'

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
