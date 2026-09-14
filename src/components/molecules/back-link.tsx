import * as stylex from '@stylexjs/stylex'
import { ArrowLeftIcon } from 'lucide-react'

import { Link } from '~/i18n/navigation'
import { icon } from '~/styles/icon'

import styles from './back-link.styles'

/** "All notes", at the top of every detail page. */
export function BackLink({ href, children }: { href: string; children: string }) {
  return (
    <Link href={href} transitionTypes={['nav-back']} {...stylex.props(styles.link)}>
      <ArrowLeftIcon aria-hidden="true" {...stylex.props(icon.inline)} /> {children}
    </Link>
  )
}
