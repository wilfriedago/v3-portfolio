import { type ReactNode } from 'react'

import { type Metadata } from 'next'

import * as stylex from '@stylexjs/stylex'
import { getTranslations } from 'next-intl/server'

import { Container } from '~/components/atoms/container'
import { CodingActivity } from '~/components/organisms/coding-activity'
import { PageHeader } from '~/components/organisms/page-header'

import { NOW_DATE, site } from '~/config/site'
import { routing } from '~/i18n/routing'
import { type Locale } from '~/i18n/routing'
import { localizedAlternates, localizedUrl } from '~/lib/seo'
import { media } from '~/styles/media.stylex'
import { color, font, fontSize, letterSpacing, lineHeight, motion, space } from '~/styles/tokens.stylex'

const DESCRIPTION = `What ${site.name} is working on, learning, and reading right now.`

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'nav' })
  const path = '/now'

  return {
    alternates: localizedAlternates(locale, path),
    description: DESCRIPTION,
    openGraph: { description: DESCRIPTION, title: t('now'), type: 'website', url: localizedUrl(locale, path) },
    title: t('now')
  }
}

const styles = stylex.create({
  body: { color: color.fgMuted, fontSize: fontSize.md, lineHeight: lineHeight.relaxed },
  date: { color: color.accent, fontFamily: font.mono, fontSize: fontSize.xs, marginTop: space.x4 },
  entry: {
    borderTopColor: color.border,
    borderTopStyle: 'solid',
    borderTopWidth: '1px',
    display: 'grid',
    gap: { default: space.x8, [media.sm]: space.x2 },
    gridTemplateColumns: { default: '160px 1fr', [media.sm]: '1fr' },
    paddingBlock: space.x8
  },
  footer: { color: color.fgSubtle, fontFamily: font.mono, fontSize: fontSize.xs, marginTop: space.x12 },
  label: {
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    letterSpacing: letterSpacing.wider,
    textTransform: 'uppercase'
  },
  link: {
    color: { ':hover': color.accentHover, default: color.accent },
    textDecorationLine: 'underline',
    textUnderlineOffset: '3px',
    transitionDuration: motion.fast,
    transitionProperty: 'color',
    transitionTimingFunction: motion.ease
  },
  list: { display: 'grid', gap: 0 },
  page: { paddingBlock: space.x20 }
})

export default async function NowPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'now' })
  const tNav = await getTranslations({ locale, namespace: 'nav' })
  const tActivity = await getTranslations({ locale, namespace: 'activity' })
  const entries: { label: string; value: ReactNode }[] = [
    { label: t('building'), value: <p>{t('buildingBody')}</p> },
    { label: t('learning'), value: <p>{t('learningBody')}</p> },
    { label: t('reading'), value: <p>{t('readingBody')}</p> },
    { label: t('outsideWork'), value: <p>{t('outsideBody')}</p> },
    /*
     * Measured rather than written: this row is the only one on the page that
     * cannot go stale. It disappears entirely when WakaTime has nothing to say.
     */
    { label: tActivity('coding'), value: <CodingActivity /> }
  ]

  return (
    <section aria-labelledby="now-title" {...stylex.props(styles.page)}>
      <Container>
        <PageHeader
          eyebrow={tNav('now')}
          title={t('title')}
          titleId="now-title"
          intro={
            <>
              {t('introBefore')}{' '}
              <a href="https://nownownow.com/about" target="_blank" rel="noreferrer" {...stylex.props(styles.link)}>
                {t('introLink')}
              </a>{' '}
              {t('introAfter')}
            </>
          }
        >
          <p {...stylex.props(styles.date)}>{NOW_DATE}</p>
        </PageHeader>

        <div {...stylex.props(styles.list)}>
          {entries.map((entry) => (
            <div key={entry.label} {...stylex.props(styles.entry)}>
              <p {...stylex.props(styles.label)}>{entry.label}</p>
              <div {...stylex.props(styles.body)}>{entry.value}</div>
            </div>
          ))}
        </div>

        <p {...stylex.props(styles.footer)}>{t('lastUpdated', { date: NOW_DATE.split(' · ')[0] ?? '' })}</p>
      </Container>
    </section>
  )
}
