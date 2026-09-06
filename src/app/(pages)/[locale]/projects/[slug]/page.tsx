import * as stylex from '@stylexjs/stylex'
import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { AdjacentNav } from '~/components/adjacent-nav'
import { ArticleHeader } from '~/components/article-header'
import { BackLink } from '~/components/back-link'
import { Container } from '~/components/container'
import { Mdx } from '~/components/mdx'
import { Prose } from '~/components/prose'
import { ReadingProgress } from '~/components/reading-progress'
import { Stat } from '~/components/stat'
import { TagList } from '~/components/tag-list'
import { WorkDiagram } from '~/components/work-diagram'
import { site } from '~/config/site'
import type { Locale } from '~/i18n/routing'
import { slugParams, getAdjacent, getProject, getProjectEntries, localesFor } from '~/lib/content'
import { localizedAlternates, localizedUrl } from '~/lib/seo'

import { color, font, fontSize, motion, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  page: { paddingBlock: space.x16 },
  sideMeta: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: space.x4,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    color: color.textTertiary
  },
  link: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: space.x1,
    color: { default: color.textSecondary, ':hover': color.accent },
    transitionProperty: 'color',
    transitionDuration: motion.fast,
    transitionTimingFunction: motion.ease
  }
})

export function generateStaticParams({ params }: { params: { locale: Locale } }) {
  return slugParams('projects', params.locale)
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: Locale; slug: string }>
}): Promise<Metadata> {
  const { locale, slug } = await params
  const entry = getProject(locale, slug)
  if (!entry) return {}

  const translated = localesFor('projects', slug)
  return {
    title: entry.title,
    description: entry.description,
    alternates: localizedAlternates(locale, entry.permalink, translated),
    openGraph: {
      type: 'article',
      title: entry.title,
      description: entry.description,
      url: localizedUrl(locale, entry.permalink),
      authors: [site.name],
      tags: entry.tags
    },
    twitter: { card: 'summary_large_image', title: entry.title, description: entry.description }
  }
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ locale: Locale; slug: string }> }) {
  const { locale, slug } = await params
  setRequestLocale(locale)

  const entry = getProject(locale, slug)
  if (!entry) notFound()

  const t = await getTranslations({ locale, namespace: 'projects' })
  const { prev, next } = getAdjacent(getProjectEntries(locale), entry.slug)
  const isContribution = entry.kind === 'contribution'

  return (
    <article {...stylex.props(styles.page)}>
      <ReadingProgress />
      {/* Narrow: header and prose share one reading column. */}
      <Container narrow>
        <BackLink href="/projects">{t('backToAll')}</BackLink>

        <ArticleHeader
          eyebrow={t(`kind.${entry.kind}`)}
          title={entry.title}
          description={entry.description}
          diagram={entry.diagram ? <WorkDiagram {...entry.diagram} /> : null}
          meta={
            <>
              <TagList tags={entry.tags} prefix="#" hrefFor={(tag) => `/projects?tag=${encodeURIComponent(tag)}`} />
              <div {...stylex.props(styles.sideMeta)}>
                <span>{entry.year}</span>
                {entry.status ? <span>{t(`status.${entry.status}`)}</span> : null}
                {entry.upstream ? <span>{entry.upstream}</span> : null}

                {isContribution && entry.prUrl ? (
                  <a href={entry.prUrl} target="_blank" rel="noreferrer" {...stylex.props(styles.link)}>
                    {t('viewPr')}
                    {entry.prNumber ? ` #${entry.prNumber}` : ''} <span aria-hidden="true">↗</span>
                  </a>
                ) : (
                  <a href={entry.repo ?? entry.link} target="_blank" rel="noreferrer" {...stylex.props(styles.link)}>
                    {t('viewRepo')} <span aria-hidden="true">↗</span>
                  </a>
                )}

                {entry.liveUrl ? (
                  <a href={entry.liveUrl} target="_blank" rel="noreferrer" {...stylex.props(styles.link)}>
                    {entry.liveLabel ?? t('liveDemo')} <span aria-hidden="true">↗</span>
                  </a>
                ) : null}

                {entry.pypiUrl ? (
                  <a href={entry.pypiUrl} target="_blank" rel="noreferrer" {...stylex.props(styles.link)}>
                    PyPI package <span aria-hidden="true">↗</span>
                  </a>
                ) : null}
              </div>
            </>
          }
          stat={entry.stat ? <Stat number={entry.stat.number} label={entry.stat.label} /> : null}
        />

        <Prose>
          <Mdx code={entry.code} />
        </Prose>

        <AdjacentNav
          label={t('adjacent')}
          prev={prev ? { href: prev.permalink, title: prev.title } : undefined}
          next={next ? { href: next.permalink, title: next.title } : undefined}
        />
      </Container>
    </article>
  )
}
