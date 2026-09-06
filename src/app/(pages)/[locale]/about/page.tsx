import * as stylex from '@stylexjs/stylex'
import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { Container } from '~/components/container'
import { PageHeader } from '~/components/page-header'
import { site, socials } from '~/config/site'
import { routing, type Locale } from '~/i18n/routing'

import { localizedAlternates, localizedUrl } from '~/lib/seo'
import { media } from '~/styles/media.stylex'
import {
  color,
  font,
  fontSize,
  fontWeight,
  layout,
  letterSpacing,
  lineHeight,
  motion,
  space
} from '~/styles/tokens.stylex'

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'about' })
  const tHero = await getTranslations({ locale, namespace: 'hero' })
  const path = '/about'
  const description = tHero('description')

  return {
    title: t('title'),
    description,
    alternates: localizedAlternates(locale, path),
    openGraph: { title: t('title'), description, url: localizedUrl(locale, path), type: 'profile' }
  }
}

const styles = stylex.create({
  page: { paddingBlock: space.x20 },
  body: {
    maxWidth: layout.proseWidth,
    display: 'flex',
    flexDirection: 'column',
    gap: space.x5,
    fontSize: fontSize.lg,
    lineHeight: lineHeight.relaxed,
    color: color.textSecondary
  },
  strong: { color: color.text, fontWeight: fontWeight.semibold },
  link: {
    color: { default: color.accent, ':hover': color.accentBright },
    textDecorationLine: 'underline',
    textUnderlineOffset: '3px',
    transitionProperty: 'color',
    transitionDuration: motion.fast,
    transitionTimingFunction: motion.ease
  },
  sectionTitle: {
    marginTop: space.x20,
    marginBottom: space.x8,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    letterSpacing: letterSpacing.wider,
    textTransform: 'uppercase',
    color: color.textTertiary
  },
  facts: {
    display: 'grid',
    gridTemplateColumns: { default: '160px 1fr', [media.sm]: '1fr' },
    margin: 0,
    maxWidth: layout.maxWidth
  },
  label: {
    paddingBlock: space.x4,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    letterSpacing: letterSpacing.wide,
    textTransform: 'uppercase',
    color: color.textTertiary,
    borderTopWidth: '1px',
    borderTopStyle: 'solid',
    borderTopColor: color.border
  },
  value: {
    paddingBlock: space.x4,
    margin: 0,
    color: color.text,
    fontSize: fontSize.base,
    borderTopWidth: { default: '1px', [media.sm]: 0 },
    borderTopStyle: 'solid',
    borderTopColor: color.border
  }
})

export default async function AboutPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: 'about' })
  const tHero = await getTranslations({ locale, namespace: 'hero' })

  // Marks the site owner as a Person for search engines and knowledge panels.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    jobTitle: site.role,
    email: site.email,
    url: site.origin,
    address: { '@type': 'PostalAddress', addressLocality: site.location },
    sameAs: socials.filter((s) => !s.href.startsWith('mailto:')).map((s) => s.href)
  }

  return (
    <section aria-labelledby="about-title" {...stylex.props(styles.page)}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Container>
        <PageHeader
          eyebrow={t('title')}
          title={site.name}
          titleId="about-title"
          intro={
            <>
              <strong {...stylex.props(styles.strong)}>
                {site.role}, {site.location}.
              </strong>{' '}
              {tHero('description')}
            </>
          }
        />

        {/* TODO(wilfried): replace these paragraphs with your own. */}
        <div {...stylex.props(styles.body)}>
          <p>{t('body1')}</p>
          <p>{t('body2')}</p>
          <p>
            {t('body3Before')}{' '}
            <a href={`mailto:${site.email}`} {...stylex.props(styles.link)}>
              {t('body3Link')}
            </a>
            .
          </p>
        </div>

        <h2 {...stylex.props(styles.sectionTitle)}>{t('facts')}</h2>
        <dl {...stylex.props(styles.facts)}>
          <dt {...stylex.props(styles.label)}>{t('role')}</dt>
          <dd {...stylex.props(styles.value)}>
            {site.role} · {site.location}
          </dd>

          <dt {...stylex.props(styles.label)}>{t('stack')}</dt>
          <dd {...stylex.props(styles.value)}>TypeScript · React {/* TODO(wilfried): your real stack */}</dd>

          <dt {...stylex.props(styles.label)}>{t('elsewhere')}</dt>
          <dd {...stylex.props(styles.value)}>
            {socials.map((social, index) => (
              <span key={social.label}>
                {index > 0 ? ' · ' : null}
                <a
                  href={social.href}
                  target={social.href.startsWith('mailto:') ? undefined : '_blank'}
                  rel={social.href.startsWith('mailto:') ? undefined : 'noreferrer'}
                  {...stylex.props(styles.link)}
                >
                  {social.label}
                </a>
              </span>
            ))}
          </dd>

          <dt {...stylex.props(styles.label)}>{t('resume')}</dt>
          <dd {...stylex.props(styles.value)}>
            <a
              href={site.resumeUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Resume PDF (opens in new tab)"
              {...stylex.props(styles.link)}
            >
              {site.resumeUrl.replace('/', '')} <span aria-hidden="true">↗</span>
            </a>
          </dd>
        </dl>
      </Container>
    </section>
  )
}
