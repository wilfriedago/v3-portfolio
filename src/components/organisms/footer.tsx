import * as stylex from '@stylexjs/stylex'
import { ArrowUpRightIcon } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'

import { Container } from '~/components/atoms/container'
import { Monogram } from '~/components/atoms/monogram'

import { resumeUrl, site, socials } from '~/config/site'
import { Link } from '~/i18n/navigation'
import { icon } from '~/styles/icon'
import { media } from '~/styles/media.stylex'
import { color, font, fontSize, fontWeight, letterSpacing, lineHeight, motion, space } from '~/styles/tokens.stylex'

const navLinks = [
    { href: '/work', key: 'work' },
    { href: '/projects', key: 'projects' },
    { href: '/notes', key: 'notes' },
    { href: '/now', key: 'now' },
    { href: '/uses', key: 'uses' }
  ] as const,
  styles = stylex.create({
    accent: {
      color: color.accent
    },
    bottom: {
      alignItems: { default: 'center', [media.sm]: 'flex-start' },
      borderTopColor: color.border,
      borderTopStyle: 'solid',
      borderTopWidth: '1px',
      color: color.fgSubtle,
      display: 'flex',
      flexDirection: { default: 'row', [media.sm]: 'column' },
      fontFamily: font.mono,
      fontSize: fontSize.xs,
      gap: space.x4,
      justifyContent: 'space-between',
      marginTop: space.x16,
      paddingTop: space.x6
    },
    colophon: {
      alignItems: 'center',
      display: 'inline-flex',
      gap: space.x2
    },
    columnTitle: {
      color: color.fgSubtle,
      fontFamily: font.mono,
      fontSize: fontSize.xs3,
      fontWeight: fontWeight.medium,
      letterSpacing: letterSpacing.wider,
      marginBottom: space.x4,
      textTransform: 'uppercase'
    },
    footer: {
      backgroundColor: color.bgSubtle,
      borderTopColor: color.border,
      borderTopStyle: 'solid',
      borderTopWidth: '1px',
      marginTop: space.x24,
      paddingBlock: space.x16
    },
    grid: {
      display: 'grid',
      gap: { default: space.x16, [media.md]: space.x10 },
      gridTemplateColumns: { default: '1.6fr 1fr 1fr', [media.md]: '1fr' }
    },
    link: {
      alignItems: 'center',
      color: { ':hover': color.accent, default: color.fgMuted },
      display: 'inline-flex',
      fontSize: fontSize.base,
      gap: space.x1,
      transitionDuration: motion.fast,
      transitionProperty: 'color',
      transitionTimingFunction: motion.ease
    },
    list: {
      display: 'flex',
      flexDirection: 'column',
      gap: space.x3,
      listStyle: 'none',
      margin: 0,
      padding: 0
    },
    mark: {
      color: color.fgSubtle,
      height: '16px',
      width: '16px'
    },
    statement: {
      color: color.fgMuted,
      fontFamily: font.display,
      fontSize: { default: fontSize.xl, [media.sm]: fontSize.lg },
      letterSpacing: letterSpacing.tight,
      lineHeight: lineHeight.snug,
      maxWidth: '42ch'
    }
  })

export function Footer() {
  const t = useTranslations('footer'),
    locale = useLocale(),
    tNav = useTranslations('nav'),
    year = new Date().getFullYear()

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
