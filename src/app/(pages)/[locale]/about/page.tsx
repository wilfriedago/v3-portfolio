import { type Metadata } from 'next'

import * as stylex from '@stylexjs/stylex'
import { ArrowUpRightIcon } from 'lucide-react'
import { getTranslations } from 'next-intl/server'

import { Container } from '~/components/atoms/container'
import { JsonLd } from '~/components/atoms/json-ld'
import { GithubActivity } from '~/components/organisms/github-activity'
import { PageHeader } from '~/components/organisms/page-header'

import { resumeUrl, site, socials } from '~/config/site'
import { Link } from '~/i18n/navigation'
import { routing } from '~/i18n/routing'
import { type Locale } from '~/i18n/routing'
import { pageAlternates } from '~/lib/markdown/discovery'
import { createProfileGraph } from '~/lib/schema'
import { localizedUrl } from '~/lib/seo'
import { icon } from '~/styles/icon'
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
    alternates: pageAlternates(locale, path),
    description,
    openGraph: { description, title: t('title'), type: 'profile', url: localizedUrl(locale, path) },
    title: t('title')
  }
}

const styles = stylex.create({
  body: {
    color: color.fgMuted,
    display: 'flex',
    flexDirection: 'column',
    fontSize: fontSize.lg,
    gap: space.x5,
    lineHeight: lineHeight.relaxed,
    maxWidth: layout.proseWidth
  },
  facts: {
    display: 'grid',
    gridTemplateColumns: { default: '160px 1fr', [media.sm]: '1fr' },
    margin: 0,
    maxWidth: layout.maxWidth
  },
  label: {
    borderTopColor: color.border,
    borderTopStyle: 'solid',
    borderTopWidth: '1px',
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    letterSpacing: letterSpacing.wide,
    paddingBlock: space.x4,
    textTransform: 'uppercase'
  },
  link: {
    color: { ':hover': color.accentHover, default: color.accent },
    display: 'inline-flex',
    alignItems: 'center',
    gap: space.x1,
    textDecorationLine: 'underline',
    textUnderlineOffset: '3px',
    transitionDuration: motion.fast,
    transitionProperty: 'color',
    transitionTimingFunction: motion.ease
  },
  page: { paddingBlock: space.x20 },
  sectionTitle: {
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    letterSpacing: letterSpacing.wider,
    marginBottom: space.x8,
    marginTop: space.x20,
    textTransform: 'uppercase'
  },
  strong: { color: color.fg, fontWeight: fontWeight.semibold },
  value: {
    borderTopColor: color.border,
    borderTopStyle: 'solid',
    borderTopWidth: { default: '1px', [media.sm]: 0 },
    color: color.fg,
    fontSize: fontSize.base,
    margin: 0,
    paddingBlock: space.x4
  }
})

export default async function AboutPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'about' })
  const tHero = await getTranslations({ locale, namespace: 'hero' })
  const tActivity = await getTranslations({ locale, namespace: 'activity' })

  return (
    <section aria-labelledby="about-title" {...stylex.props(styles.page)}>
      <JsonLd graph={createProfileGraph(locale, { description: tHero('description'), name: t('title') })} />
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

        <div {...stylex.props(styles.body)}>
          <p>{t('body1')}</p>
          <p>{t('body2')}</p>
          <p>
            {t('body3Before')}{' '}
            <Link href="/contact" {...stylex.props(styles.link)}>
              {t('body3Link')}
            </Link>{' '}
            {t('body3After')}
          </p>
        </div>

        <h2 {...stylex.props(styles.sectionTitle)}>{t('facts')}</h2>
        <dl {...stylex.props(styles.facts)}>
          <dt {...stylex.props(styles.label)}>{t('role')}</dt>
          <dd {...stylex.props(styles.value)}>
            {site.role} · {site.location}
          </dd>

          <dt {...stylex.props(styles.label)}>{t('stack')}</dt>
          <dd {...stylex.props(styles.value)}>{site.stack.join(' · ')}</dd>

          <dt {...stylex.props(styles.label)}>{t('elsewhere')}</dt>
          <dd {...stylex.props(styles.value)}>
            {socials.map((social, index) => (
              <span key={social.label}>
                {index > 0 && ' · '}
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
            {/*
              The name has to start with the filename the link actually shows.
              An `aria-label` of "Resume PDF" over visible text reading
              "RESUME_WILFRIED_AGO.pdf" is two different names for one link —
              the case WCAG 2.5.3 exists for, and the reason someone using
              voice control could not ask for it by what they can see.
            */}
            <Link
              href={resumeUrl(locale)}
              target="_blank"
              rel="noreferrer"
              aria-label={`${resumeUrl(locale).split('/').pop()} — resume PDF (opens in new tab)`}
              {...stylex.props(styles.link)}
            >
              {resumeUrl(locale).split('/').pop()}{' '}
              <ArrowUpRightIcon aria-hidden="true" {...stylex.props(icon.inline)} />
            </Link>
          </dd>
        </dl>

        <h2 {...stylex.props(styles.sectionTitle)}>{tActivity('githubTitle')}</h2>
        <GithubActivity locale={locale} />
      </Container>
    </section>
  )
}
