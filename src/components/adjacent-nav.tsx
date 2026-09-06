import * as stylex from '@stylexjs/stylex'
import { Link } from '~/i18n/navigation'

import { media } from '~/styles/media.stylex'
import { color, font, fontSize, lineHeight, motion, radius, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  nav: {
    display: 'grid',
    gridTemplateColumns: { default: '1fr 1fr', [media.sm]: '1fr' },
    gap: space.x4,
    marginTop: space.x20,
    paddingTop: space.x10,
    borderTopWidth: '1px',
    borderTopStyle: 'solid',
    borderTopColor: color.border
  },
  item: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.x2,
    padding: space.x5,
    borderRadius: radius.lg,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: { default: color.border, ':hover': color.borderAccent },
    backgroundColor: { default: 'transparent', ':hover': color.surface },
    transitionProperty: 'background-color, border-color',
    transitionDuration: motion.fast,
    transitionTimingFunction: motion.ease
  },
  next: {
    textAlign: 'right',
    alignItems: 'flex-end'
  },
  label: {
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    color: color.accent
  },
  title: {
    fontFamily: font.display,
    fontSize: fontSize.lg,
    lineHeight: lineHeight.snug,
    color: color.text
  }
})

export interface AdjacentTarget {
  href: string
  title: string
}

interface AdjacentNavProps {
  label: string
  prev?: AdjacentTarget
  next?: AdjacentTarget
  prevLabel?: string
  nextLabel?: string
}

/** Previous/next links at the foot of a detail page. */
export function AdjacentNav({ label, prev, next, prevLabel = '← Previous', nextLabel = 'Next →' }: AdjacentNavProps) {
  if (!prev && !next) return null

  return (
    <nav aria-label={label} {...stylex.props(styles.nav)}>
      {prev ? (
        <Link href={prev.href} {...stylex.props(styles.item)}>
          <span {...stylex.props(styles.label)}>{prevLabel}</span>
          <span {...stylex.props(styles.title)}>{prev.title}</span>
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link href={next.href} {...stylex.props(styles.item, styles.next)}>
          <span {...stylex.props(styles.label)}>{nextLabel}</span>
          <span {...stylex.props(styles.title)}>{next.title}</span>
        </Link>
      ) : (
        <span />
      )}
    </nav>
  )
}
