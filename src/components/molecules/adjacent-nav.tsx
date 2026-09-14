import * as stylex from '@stylexjs/stylex'
import { ArrowLeftIcon, ArrowRightIcon } from 'lucide-react'

import { Link } from '~/i18n/navigation'
import { icon } from '~/styles/icon'

import styles from './adjacent-nav.styles'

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
export function AdjacentNav({ label, prev, next, prevLabel = 'Previous', nextLabel = 'Next' }: AdjacentNavProps) {
  if (!prev && !next) {
    return null
  }

  return (
    <nav aria-label={label} {...stylex.props(styles.nav)}>
      {prev ? (
        <Link href={prev.href} transitionTypes={['nav-back']} {...stylex.props(styles.item)}>
          <span {...stylex.props(styles.label)}>
            <ArrowLeftIcon aria-hidden="true" {...stylex.props(icon.inline)} />
            {prevLabel}
          </span>
          <span {...stylex.props(styles.title)}>{prev.title}</span>
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link href={next.href} transitionTypes={['nav-forward']} {...stylex.props(styles.item, styles.next)}>
          <span {...stylex.props(styles.label)}>
            {nextLabel}
            <ArrowRightIcon aria-hidden="true" {...stylex.props(icon.inline)} />
          </span>
          <span {...stylex.props(styles.title)}>{next.title}</span>
        </Link>
      ) : (
        <span />
      )}
    </nav>
  )
}
