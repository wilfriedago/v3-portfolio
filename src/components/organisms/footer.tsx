import * as stylex from '@stylexjs/stylex'
import { ArrowUpRightIcon } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'

import { Container } from '~/components/atoms/container'
import { Monogram } from '~/components/atoms/monogram'

import { resumeUrl, site, socials } from '~/config/site'
import { Link } from '~/i18n/navigation'
import { icon } from '~/styles/icon'

import styles from './footer.styles'

const navLinks = [
  { href: '/works', key: 'work' },
  { href: '/notes', key: 'notes' },
  { href: '/now', key: 'now' },
  { href: '/uses', key: 'uses' },
  { href: '/contact', key: 'contact' }
] as const

export function Footer() {
  const t = useTranslations('footer')
  const locale = useLocale()
  const tNav = useTranslations('nav')
  const year = new Date().getFullYear()

  return (
    <footer {...stylex.props(styles.footer)}>
      <Container>
        <div {...stylex.props(styles.grid)}>
          <p {...stylex.props(styles.statement)}>
            {t('statementBefore')} <span {...stylex.props(styles.accent)}>{t('statementAccent')}</span>{' '}
            {t('statementAfter')}
          </p>

          <nav aria-labelledby="footer-elsewhere">
            <h2 id="footer-elsewhere" {...stylex.props(styles.columnTitle)}>
              {t('elsewhere')}
            </h2>
            <ul {...stylex.props(styles.list)}>
              {socials.map((social) => {
                const external = !social.href.startsWith('mailto:')
                return (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target={external ? '_blank' : undefined}
                      rel={external ? 'noreferrer' : undefined}
                      aria-label={social.label}
                      {...stylex.props(styles.link)}
                    >
                      {social.label}
                      {external && <ArrowUpRightIcon aria-hidden="true" {...stylex.props(icon.inline)} />}
                    </a>
                  </li>
                )
              })}
            </ul>
          </nav>

          <nav aria-labelledby="footer-navigate">
            <h2 id="footer-navigate" {...stylex.props(styles.columnTitle)}>
              {t('navigate')}
            </h2>
            <ul {...stylex.props(styles.list)}>
              {navLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} {...stylex.props(styles.link)}>
                    {tNav(item.key)}
                  </Link>
                </li>
              ))}
              <li>
                <a
                  href={resumeUrl(locale)}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={tNav('resumeAria')}
                  {...stylex.props(styles.link)}
                >
                  {tNav('resume')} <ArrowUpRightIcon aria-hidden="true" {...stylex.props(icon.inline)} />
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div {...stylex.props(styles.bottom)}>
          <span>{t('builtIn', { location: site.location, name: site.name, year })}</span>
          <span {...stylex.props(styles.colophon)}>
            <Monogram style={styles.mark} />
            {t('colophon')}
          </span>
        </div>
      </Container>
    </footer>
  )
}
