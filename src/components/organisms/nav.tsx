'use client'

import * as stylex from '@stylexjs/stylex'
import { useTranslations } from 'next-intl'

import { Monogram } from '~/components/atoms/monogram'
import { LanguageSwitcher } from '~/components/molecules/language-switcher'
import { ThemeToggle } from '~/components/molecules/theme-toggle'

import { site } from '~/config/site'
import { Link, usePathname } from '~/i18n/navigation'

import styles from './nav.styles'

const items = [
  { href: '/works', key: 'work' },
  { href: '/notes', key: 'notes' },
  { href: '/about', key: 'about' },
  { href: '/now', key: 'now' },
  { href: '/uses', key: 'uses' }
] as const

export function Nav() {
  const t = useTranslations('nav')
  const pathname = usePathname()

  /** A section is current when the URL is that page or anything beneath it. */
  function isActive(href: string): boolean {
    return pathname === href || pathname.startsWith(`${href}/`)
  }

  return (
    <nav aria-label={t('label')} {...stylex.props(styles.nav)}>
      <div {...stylex.props(styles.inner)}>
        <Link href="/" aria-label={t('home', { name: site.name })} {...stylex.props(styles.logo)}>
          <Monogram />
          <span {...stylex.props(styles.logoText)}>{site.name}</span>
        </Link>

        <ul {...stylex.props(styles.links)}>
          {items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive(item.href) ? 'page' : undefined}
                {...stylex.props(styles.link, isActive(item.href) && styles.active)}
              >
                {t(item.key)}
              </Link>
            </li>
          ))}

          <li>
            <LanguageSwitcher />
          </li>

          <li>
            <ThemeToggle />
          </li>
        </ul>
      </div>
    </nav>
  )
}
