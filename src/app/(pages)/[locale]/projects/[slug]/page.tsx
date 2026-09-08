import { type Metadata } from 'next'
import { notFound } from 'next/navigation'

import * as stylex from '@stylexjs/stylex'
import { ArrowUpRightIcon } from 'lucide-react'
import { getTranslations } from 'next-intl/server'

import { Container } from '~/components/atoms/container'
import { PageTransition } from '~/components/atoms/page-transition'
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
import { type Locale } from '~/i18n/routing'
import { getAdjacent, getProject, getProjectEntries, localesFor, slugParams } from '~/lib/content'
import { localizedAlternates, localizedUrl } from '~/lib/seo'
import { titleTransitionName } from '~/lib/view-transitions'
import { icon } from '~/styles/icon'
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
  const { locale, slug } = await params
  const entry = getProject(locale, slug)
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
  const { locale, slug } = await params
  const entry = getProject(locale, slug)
  if (!entry) {
    notFound()
  }

  const t = await getTranslations({ locale, namespace: 'projects' })
  const { prev, next } = getAdjacent(getProjectEntries(locale), entry.slug)
  const isContribution = entry.kind === 'contribution'

  return (
    <PageTransition>
      <article {...stylex.props(styles.page)}>
        <ReadingProgress />
        {/* Narrow: header and prose share one reading column. */}
        <Container narrow>
          <BackLink href="/projects">{t('backToAll')}</BackLink>

          <ArticleHeader
            transitionName={titleTransitionName('projects', entry.slug)}
            eyebrow={t(`kind.${entry.kind}`)}
            title={entry.title}
            description={entry.description}
            diagram={entry.diagram && <WorkDiagram {...entry.diagram} />}
            meta={
              <>
                <TagList tags={entry.tags} prefix="#" hrefFor={(tag) => `/projects?tag=${encodeURIComponent(tag)}`} />
                <div {...stylex.props(styles.sideMeta)}>
                  <span>{entry.year}</span>
                  {entry.status && <span>{t(`status.${entry.status}`)}</span>}
                  {entry.upstream && <span>{entry.upstream}</span>}

                  {isContribution && entry.prUrl ? (
                    <a href={entry.prUrl} target="_blank" rel="noreferrer" {...stylex.props(styles.link)}>
                      {t('viewPr')}
                      {entry.prNumber ? ` #${entry.prNumber}` : ''}{' '}
                      <ArrowUpRightIcon aria-hidden="true" {...stylex.props(icon.inline)} />
                    </a>
                  ) : (
                    <a href={entry.repo ?? entry.link} target="_blank" rel="noreferrer" {...stylex.props(styles.link)}>
                      {t('viewRepo')} <ArrowUpRightIcon aria-hidden="true" {...stylex.props(icon.inline)} />
                    </a>
                  )}

                  {entry.liveUrl && (
                    <a href={entry.liveUrl} target="_blank" rel="noreferrer" {...stylex.props(styles.link)}>
                      {entry.liveLabel ?? t('liveDemo')}{' '}
                      <ArrowUpRightIcon aria-hidden="true" {...stylex.props(icon.inline)} />
                    </a>
                  )}

                  {entry.pypiUrl && (
                    <a href={entry.pypiUrl} target="_blank" rel="noreferrer" {...stylex.props(styles.link)}>
                      PyPI package <ArrowUpRightIcon aria-hidden="true" {...stylex.props(icon.inline)} />
                    </a>
                  )}
                </div>
              </>
            }
            stat={entry.stat && <Stat number={entry.stat.number} label={entry.stat.label} />}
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
    </PageTransition>
  )
}
