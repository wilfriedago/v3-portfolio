import * as stylex from '@stylexjs/stylex'
import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import type { ReactNode } from 'react'

import { Container } from '~/components/atoms/container'
import { PageHeader } from '~/components/organisms/page-header'
import { NOW_DATE, site } from '~/config/site'
import { routing, type Locale } from '~/i18n/routing'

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
    title: t('now'),
    description: DESCRIPTION,
    alternates: localizedAlternates(locale, path),
    openGraph: { title: t('now'), description: DESCRIPTION, url: localizedUrl(locale, path), type: 'website' }
  }
}

const styles = stylex.create({
  page: { paddingBlock: space.x20 },
  date: { marginTop: space.x4, fontFamily: font.mono, fontSize: fontSize.xs, color: color.accent },
  link: {
    color: { default: color.accent, ':hover': color.accentHover },
    textDecorationLine: 'underline',
    textUnderlineOffset: '3px',
    transitionProperty: 'color',
    transitionDuration: motion.fast,
    transitionTimingFunction: motion.ease
  },
  list: { display: 'grid', gap: 0 },
  entry: {
    display: 'grid',
    gridTemplateColumns: { default: '160px 1fr', [media.sm]: '1fr' },
    gap: { default: space.x8, [media.sm]: space.x2 },
    paddingBlock: space.x8,
    borderTopWidth: '1px',
    borderTopStyle: 'solid',
    borderTopColor: color.border
  },
  label: {
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    letterSpacing: letterSpacing.wider,
    textTransform: 'uppercase',
    color: color.fgSubtle
  },
  body: { fontSize: fontSize.md, lineHeight: lineHeight.relaxed, color: color.fgMuted },
  footer: { marginTop: space.x12, fontFamily: font.mono, fontSize: fontSize.xs, color: color.fgSubtle }
})

export default async function NowPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: 'now' })
  const tNav = await getTranslations({ locale, namespace: 'nav' })

  /* TODO(wilfried): replace these with what is actually true right now. */
  const entries: { label: string; value: ReactNode }[] = [
    { label: t('building'), value: <p>{t('buildingBody')}</p> },
    { label: t('learning'), value: <p>{t('learningBody')}</p> },
    {
      label: t('reading'),
      value: <p>{t('readingBody')}</p>
    },
    { label: t('outsideWork'), value: <p>{t('outsideBody')}</p> }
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
              </a>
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
