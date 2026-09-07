import * as stylex from '@stylexjs/stylex'

import { Link } from '~/i18n/navigation'
import { media } from '~/styles/media.stylex'
import { color, font, fontSize, lineHeight, motion, radius, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  item: {
    backgroundColor: { ':hover': color.surface, default: 'transparent' },
    borderColor: { ':hover': color.borderAccent, default: color.border },
    borderRadius: radius.lg,
    borderStyle: 'solid',
    borderWidth: '1px',
    display: 'flex',
    flexDirection: 'column',
    gap: space.x2,
    padding: space.x5,
    transitionDuration: motion.fast,
    transitionProperty: 'background-color, border-color',
    transitionTimingFunction: motion.ease
  },
  label: {
    color: color.accent,
    fontFamily: font.mono,
    fontSize: fontSize.xs
  },
  nav: {
    borderTopColor: color.border,
    borderTopStyle: 'solid',
    borderTopWidth: '1px',
    display: 'grid',
    gap: space.x4,
    gridTemplateColumns: { default: '1fr 1fr', [media.sm]: '1fr' },
    marginTop: space.x20,
    paddingTop: space.x10
  },
  next: {
    alignItems: 'flex-end',
    textAlign: 'right'
  },
  title: {
    color: color.fg,
    fontFamily: font.display,
    fontSize: fontSize.lg,
    lineHeight: lineHeight.snug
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
  if (!prev && !next) {
    return null
  }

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
