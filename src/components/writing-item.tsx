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
  item: {
    display: 'grid',
    gridTemplateColumns: { default: '104px 1fr auto', [media.sm]: '1fr' },
    gap: { default: space.x6, [media.sm]: space.x2 },
    alignItems: 'baseline',
    paddingBlock: space.x6,
    paddingInline: { default: space.x4, [media.sm]: space.x3 },
    borderRadius: radius.lg,
    backgroundColor: { default: 'transparent', ':hover': color.surface },
    transitionProperty: 'background-color',
    transitionDuration: motion.fast,
    transitionTimingFunction: motion.ease
  },
  date: {
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    color: color.textTertiary,
    letterSpacing: letterSpacing.wide,
    whiteSpace: 'nowrap'
  },
  title: {
    display: 'block',
    fontFamily: font.display,
    fontSize: fontSize.xl,
    fontWeight: fontWeight.regular,
    lineHeight: lineHeight.snug,
    letterSpacing: letterSpacing.tight,
    color: color.text,
    marginBottom: space.x2
  },
  excerpt: {
    display: 'block',
    fontSize: fontSize.base,
    color: color.textSecondary,
    maxWidth: '62ch'
  },
  meta: {
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    color: color.textTertiary,
    whiteSpace: 'nowrap'
  }
})

interface WritingItemProps {
  href: string
  date: string
  title: string
  excerpt: string
  readTime: string
}

export function WritingItem({ href, date, title, excerpt, readTime }: WritingItemProps) {
  return (
    <Link href={href} {...stylex.props(styles.item)}>
      <span {...stylex.props(styles.date)}>{date}</span>
      <span>
        <span {...stylex.props(styles.title)}>{title}</span>
        <span {...stylex.props(styles.excerpt)}>{excerpt}</span>
      </span>
      <span {...stylex.props(styles.meta)}>{readTime}</span>
    </Link>
  )
}
