import { ViewTransition } from 'react'

import * as stylex from '@stylexjs/stylex'

import { Link } from '~/i18n/navigation'

import styles from './note-item.styles'

interface NoteItemProps {
  href: string
  /** Pairs this title with the heading it opens; see `titleTransitionName`. */
  transitionName: string
  date: string
  title: string
  excerpt: string
  readTime: string
}

export function NoteItem({ href, transitionName, date, title, excerpt, readTime }: NoteItemProps) {
  return (
    <Link href={href} transitionTypes={['nav-forward']} {...stylex.props(styles.item)}>
      <span {...stylex.props(styles.date)}>{date}</span>
      <span>
        <ViewTransition default="none" name={transitionName} share="text-morph">
          <span {...stylex.props(styles.title)}>{title}</span>
        </ViewTransition>
        <span {...stylex.props(styles.excerpt)}>{excerpt}</span>
      </span>
      <span {...stylex.props(styles.meta)}>{readTime}</span>
    </Link>
  )
}
