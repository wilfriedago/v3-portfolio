import * as stylex from '@stylexjs/stylex'
import { useLocale, useTranslations } from 'next-intl'
import { Link } from '~/i18n/navigation'

import { Container } from '~/components/atoms/container'
import { Monogram } from '~/components/atoms/monogram'
import { resumeUrl, site, socials } from '~/config/site'
import { media } from '~/styles/media.stylex'
import { color, font, fontSize, fontWeight, letterSpacing, lineHeight, motion, space } from '~/styles/tokens.stylex'

const navLinks = [
  { href: '/work', key: 'work' },
  { href: '/projects', key: 'projects' },
  { href: '/writing', key: 'writing' },
  { href: '/now', key: 'now' },
  { href: '/uses', key: 'uses' }
] as const

const styles = stylex.create({
  footer: {
    marginTop: space.x24,
    paddingBlock: space.x16,
    borderTopWidth: '1px',
    borderTopStyle: 'solid',
    borderTopColor: color.border,
    backgroundColor: color.bgSubtle
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: { default: '1.6fr 1fr 1fr', [media.md]: '1fr' },
    gap: { default: space.x16, [media.md]: space.x10 }
  },
  statement: {
    fontFamily: font.display,
    fontSize: { default: fontSize.xl, [media.sm]: fontSize.lg },
    lineHeight: lineHeight.snug,
    letterSpacing: letterSpacing.tight,
    color: color.fgMuted,
    maxWidth: '42ch'
  },
  accent: {
    color: color.accent
  },
  columnTitle: {
    fontFamily: font.mono,
    fontSize: fontSize.xs3,
    fontWeight: fontWeight.medium,
    letterSpacing: letterSpacing.wider,
    textTransform: 'uppercase',
    color: color.fgSubtle,
    marginBottom: space.x4
  },
  list: {
    listStyle: 'none',
    margin: 0,
    padding: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: space.x3
  },
  link: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: space.x1,
    fontSize: fontSize.base,
    color: { default: color.fgMuted, ':hover': color.accent },
    transitionProperty: 'color',
    transitionDuration: motion.fast,
    transitionTimingFunction: motion.ease
  },
  bottom: {
    marginTop: space.x16,
    paddingTop: space.x6,
    borderTopWidth: '1px',
    borderTopStyle: 'solid',
    borderTopColor: color.border,
    display: 'flex',
    flexDirection: { default: 'row', [media.sm]: 'column' },
    alignItems: { default: 'center', [media.sm]: 'flex-start' },
    justifyContent: 'space-between',
    gap: space.x4,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    color: color.fgSubtle
  },
  colophon: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: space.x2
  },
  mark: {
    width: '16px',
    height: '16px',
    color: color.fgSubtle
  }
})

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
                      aria-label={external ? `${social.label} ↗` : social.label}
                      {...stylex.props(styles.link)}
                    >
                      {social.label}
                      {external ? <span aria-hidden="true">↗</span> : null}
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
                  {tNav('resume')} <span aria-hidden="true">↗</span>
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div {...stylex.props(styles.bottom)}>
          <span>{t('builtIn', { year, name: site.name, location: site.location })}</span>
          <span {...stylex.props(styles.colophon)}>
            <Monogram style={styles.mark} />
            {t('colophon')}
          </span>
        </div>
      </Container>
    </footer>
  )
}
