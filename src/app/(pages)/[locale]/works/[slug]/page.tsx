import { type Metadata } from 'next'
import { notFound } from 'next/navigation'

import * as stylex from '@stylexjs/stylex'
import { ArrowUpRightIcon } from 'lucide-react'
import { getTranslations } from 'next-intl/server'

import { Container } from '~/components/atoms/container'
import { JsonLd } from '~/components/atoms/json-ld'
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
import { getAdjacent, getWork, getWorkEntries, localesFor, slugParams, yearOf } from '~/lib/content'
import { pageAlternates } from '~/lib/markdown/discovery'
import { createWorkGraph } from '~/lib/schema'
import { localizedUrl } from '~/lib/seo'
import { titleTransitionName } from '~/lib/view-transitions'
import { kindMessageKey } from '~/lib/work'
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
  return slugParams('works', params.locale)
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: Locale; slug: string }>
}): Promise<Metadata> {
  const { locale, slug } = await params
  const entry = getWork(locale, slug)
  if (!entry) {
    return {}
  }

  const translated = localesFor('works', slug)
  return {
    alternates: pageAlternates(locale, entry.permalink, translated),
    description: entry.description,
    openGraph: {
      authors: [site.name],
      description: entry.description,
      publishedTime: entry.date,
      tags: entry.tech,
      title: entry.title,
      type: 'article',
      url: localizedUrl(locale, entry.permalink)
    },
    title: entry.title,
    twitter: { card: 'summary_large_image', description: entry.description, title: entry.title }
  }
}

export default async function WorkDetailPage({ params }: { params: Promise<{ locale: Locale; slug: string }> }) {
  const { locale, slug } = await params
  const entry = getWork(locale, slug)
  if (!entry) {
    notFound()
  }

  const t = await getTranslations({ locale, namespace: 'work' })
  const { prev, next } = getAdjacent(getWorkEntries(locale), entry.slug)
  const isCaseStudy = entry.kind === 'case-study'
  const isContribution = entry.kind === 'contribution'
  /*
   * A case study's eyebrow already names the employer and the role; anything
   * else falls back to what kind of thing it is.
   */
  const eyebrow = entry.eyebrow ?? t(`kind.${kindMessageKey(entry.kind)}`)
  const sourceHref = isContribution ? (entry.prUrl ?? entry.link) : (entry.repo ?? entry.link)

  return (
    <PageTransition>
      <article {...stylex.props(styles.page)}>
        <JsonLd graph={createWorkGraph(locale, entry, { name: t('title'), path: '/works' })} />
        <ReadingProgress />
        {/* Narrow: header and prose share one reading column. */}
        <Container narrow>
          <BackLink href="/works">{t('backToAll')}</BackLink>

          <ArticleHeader
            transitionName={titleTransitionName('works', entry.slug)}
            eyebrow={eyebrow}
            title={entry.title}
            description={entry.description}
            diagram={entry.diagram && <WorkDiagram {...entry.diagram} />}
            meta={
              <>
                <TagList tags={entry.tech} hrefFor={(tech) => `/works?tech=${encodeURIComponent(tech)}`} />
                {/*
                 * A case study is a piece of writing and carries no links of its
                 * own; everything else points at the code it describes.
                 */}
                {!isCaseStudy && (
                  <div {...stylex.props(styles.sideMeta)}>
                    <span>{yearOf(entry)}</span>
                    {entry.status && <span>{t(`status.${entry.status}`)}</span>}
                    {entry.upstream && <span>{entry.upstream}</span>}

                    {sourceHref && (
                      <a href={sourceHref} target="_blank" rel="noreferrer" {...stylex.props(styles.link)}>
                        {isContribution ? t('viewPr') : t('viewRepo')}
                        {isContribution && entry.prNumber ? ` #${entry.prNumber}` : ''}{' '}
                        <ArrowUpRightIcon aria-hidden="true" {...stylex.props(icon.inline)} />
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
                )}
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
