import  { type Metadata } from 'next'
import { notFound } from 'next/navigation'

import * as stylex from '@stylexjs/stylex'
import { getTranslations } from 'next-intl/server'

import { Container } from '~/components/atoms/container'
import { Prose } from '~/components/atoms/prose'
import { ReadingProgress } from '~/components/atoms/reading-progress'
import { AdjacentNav } from '~/components/molecules/adjacent-nav'
import { BackLink } from '~/components/molecules/back-link'
import { Stat } from '~/components/molecules/stat'
import { TagList } from '~/components/molecules/tag-list'
import { WorkDiagram } from '~/components/molecules/work-diagram'
import { ArticleHeader } from '~/components/organisms/article-header'
import { Mdx } from '~/components/organisms/mdx'

import { site } from '~/config/site'
import  { type Locale } from '~/i18n/routing'
import { getAdjacent, getProject, getProjectEntries, localesFor, slugParams } from '~/lib/content'
import { localizedAlternates, localizedUrl } from '~/lib/seo'
import { color, font, fontSize, motion, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  link: {
    alignItems: 'center',
    color: { ':hover': color.accent, default: color.fgMuted },
    display: 'inline-flex',
    gap: space.x1,
    transitionDuration: motion.fast,
    transitionProperty: 'color',
    transitionTimingFunction: motion.ease
  },
  page: { paddingBlock: space.x16 },
  sideMeta: {
    alignItems: 'center',
    color: color.fgSubtle,
    display: 'flex',
    flexWrap: 'wrap',
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    gap: space.x4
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
  const { locale, slug } = await params,
    entry = getProject(locale, slug)
  if (!entry) {
    return {}
  }

  const translated = localesFor('projects', slug)
  return {
    alternates: localizedAlternates(locale, entry.permalink, translated),
    description: entry.description,
    openGraph: {
      authors: [site.name],
      description: entry.description,
      tags: entry.tags,
      title: entry.title,
      type: 'article',
      url: localizedUrl(locale, entry.permalink)
    },
    title: entry.title,
    twitter: { card: 'summary_large_image', description: entry.description, title: entry.title }
  }
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ locale: Locale; slug: string }> }) {
  const { locale, slug } = await params,
    entry = getProject(locale, slug)
  if (!entry) {
    notFound()
  }

  const t = await getTranslations({ locale, namespace: 'projects' }),
    { prev, next } = getAdjacent(getProjectEntries(locale), entry.slug),
    isContribution = entry.kind === 'contribution'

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
