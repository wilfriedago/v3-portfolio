import { ViewTransition } from 'react'

import * as stylex from '@stylexjs/stylex'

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
  date: {
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    letterSpacing: letterSpacing.wide,
    whiteSpace: 'nowrap'
  },
  excerpt: {
    color: color.fgMuted,
    display: 'block',
    fontSize: fontSize.base,
    maxWidth: '62ch'
  },
  item: {
    alignItems: 'baseline',
    backgroundColor: { ':hover': color.surface, default: 'transparent' },
    borderRadius: radius.lg,
    display: 'grid',
    gap: { default: space.x6, [media.sm]: space.x2 },
    gridTemplateColumns: { default: '104px 1fr auto', [media.sm]: '1fr' },
    paddingBlock: space.x6,
    paddingInline: { default: space.x4, [media.sm]: space.x3 },
    transitionDuration: motion.fast,
    transitionProperty: 'background-color',
    transitionTimingFunction: motion.ease
  },
  meta: {
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    whiteSpace: 'nowrap'
  },
  title: {
    color: color.fg,
    display: 'block',
    fontFamily: font.display,
    fontSize: fontSize.xl,
    fontWeight: fontWeight.regular,
    letterSpacing: letterSpacing.tight,
    lineHeight: lineHeight.snug,
    marginBottom: space.x2
  }
})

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
