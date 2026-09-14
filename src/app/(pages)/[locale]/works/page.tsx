import { type ReactNode } from 'react'

import { type Metadata } from 'next'

import * as stylex from '@stylexjs/stylex'
import { getTranslations } from 'next-intl/server'

import { Container } from '~/components/atoms/container'
import { EmptyState } from '~/components/atoms/empty-state'
import { JsonLd } from '~/components/atoms/json-ld'
import { PageTransition } from '~/components/atoms/page-transition'
import { FilterBar } from '~/components/molecules/filter-bar'
import { type FilterOption } from '~/components/molecules/filter-bar'
import { PageHeader } from '~/components/organisms/page-header'
import { ProjectCard } from '~/components/organisms/project-card'
import { WorkCard } from '~/components/organisms/work-card'

import { routing } from '~/i18n/routing'
import { type Locale } from '~/i18n/routing'
import { type Work, type WorkKind, collectTech, getWorkEntries } from '~/lib/content'
import { pageAlternates } from '~/lib/markdown/discovery'
import { createListingGraph } from '~/lib/schema'
import { localizedUrl } from '~/lib/seo'
import { titleTransitionName } from '~/lib/view-transitions'
import { media } from '~/styles/media.stylex'
import { color, font, fontSize, letterSpacing, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  caseStudyGrid: { display: 'grid', gap: space.x6 },
  compactGrid: {
    display: 'grid',
    gap: space.x5,
    gridTemplateColumns: { default: 'repeat(3, 1fr)', [media.lg]: 'repeat(2, 1fr)', [media.sm]: '1fr' }
  },
  filterStack: { display: 'flex', flexDirection: 'column', gap: space.x4 },
  group: { marginBottom: space.x16 },
  groupCount: {
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    letterSpacing: letterSpacing.wide
  },
  groupHeader: {
    alignItems: 'baseline',
    borderBottomColor: color.border,
    borderBottomStyle: 'solid',
    borderBottomWidth: '1px',
    display: 'flex',
    gap: space.x4,
    justifyContent: 'space-between',
    marginBottom: space.x6,
    paddingBottom: space.x3
  },
  groupTitle: { color: color.fg, fontFamily: font.display, fontSize: fontSize.xl },
  page: { paddingBlock: space.x20 }
})

const KINDS = ['case-study', 'personal', 'contribution'] as const

type KindFilter = WorkKind | 'all'

function parseKind(value: string | undefined): KindFilter {
  return KINDS.includes(value as WorkKind) ? (value as WorkKind) : 'all'
}

/** Builds a /works URL from the two independent filter axes. */
function worksPath(kind: KindFilter, tech: string | null): string {
  const params = new URLSearchParams()
  if (kind !== 'all') {
    params.set('kind', kind)
  }
  if (tech) {
    params.set('tech', tech)
  }
  const query = params.toString()
  return query ? `/works?${query}` : '/works'
}

function Group({ id, title, count, children }: { id: string; title: string; count: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} {...stylex.props(styles.group)}>
      <div {...stylex.props(styles.groupHeader)}>
        <h2 id={id} {...stylex.props(styles.groupTitle)}>
          {title}
        </h2>
        <span {...stylex.props(styles.groupCount)}>{count}</span>
      </div>
      {children}
    </section>
  )
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'work' })
  const path = '/works'

  return {
    alternates: pageAlternates(locale, path),
    description: t('description'),
    openGraph: { description: t('description'), title: t('title'), type: 'website', url: localizedUrl(locale, path) },
    title: t('title')
  }
}

export default async function WorkIndexPage({
  params,
  searchParams
}: {
  params: Promise<{ locale: Locale }>
  searchParams: Promise<{ kind?: string; tech?: string }>
}) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'work' })
  const tNav = await getTranslations({ locale, namespace: 'nav' })
  const query = await searchParams
  const selectedKind = parseKind(query.kind)
  const selectedTech = query.tech ?? null
  const all = getWorkEntries(locale)
  const entries = all.filter((entry) => {
    const kindMatches = selectedKind === 'all' || entry.kind === selectedKind
    const techMatches = !selectedTech || entry.tech.includes(selectedTech)
    return kindMatches && techMatches
  })
  const of = (kind: WorkKind): Work[] => entries.filter((entry) => entry.kind === kind)
  const caseStudies = of('case-study')
  const personal = of('personal')
  const contributions = of('contribution')

  const kindOptions = [
    ['all', t('all')],
    ['case-study', t('caseStudies')],
    ['personal', t('personal')],
    ['contribution', t('contribution')]
  ] as const
  const kindFilters: FilterOption[] = kindOptions.map(([kind, label]) => {
    const active = selectedKind === kind
    // An active chip other than "All" toggles the axis back off.
    const target: KindFilter = active && kind !== 'all' ? 'all' : kind
    return { active, href: worksPath(target, selectedTech), label, value: kind }
  })
  const techFilters: FilterOption[] = [
    { active: !selectedTech, href: worksPath(selectedKind, null), label: t('allTech'), value: 'all-tech' },
    ...collectTech(all).map((tech) => ({
      active: selectedTech === tech,
      href: worksPath(selectedKind, selectedTech === tech ? null : tech),
      value: tech
    }))
  ]

  return (
    <PageTransition>
      <section aria-labelledby="work-index-title" {...stylex.props(styles.page)}>
        {/* The unfiltered collection: a filtered view canonicalises to this page. */}
        <JsonLd
          graph={createListingGraph(
            locale,
            '/works',
            { description: t('description'), name: t('title') },
            all.map((entry) => ({ name: entry.title, path: entry.permalink }))
          )}
        />
        <Container>
          <PageHeader eyebrow={tNav('work')} title={t('title')} titleId="work-index-title" intro={t('intro')}>
            <div {...stylex.props(styles.filterStack)}>
              <FilterBar label={t('filterKind')} options={kindFilters} />
              <FilterBar label={t('filterTech')} options={techFilters} />
            </div>
          </PageHeader>

          {entries.length === 0 ? (
            <EmptyState>{selectedTech || selectedKind !== 'all' ? t('emptyFiltered') : t('empty')}</EmptyState>
          ) : (
            <>
              {/*
               * One group per kind rather than a "featured" group of its own:
               * a featured entry belongs with its peers, and `featured` decides
               * how large its card is inside that group instead of listing it
               * twice on the same page.
               */}
              {caseStudies.length > 0 && (
                <Group
                  id="case-studies-title"
                  title={t('caseStudies')}
                  count={t('studies', { count: caseStudies.length })}
                >
                  <div {...stylex.props(styles.caseStudyGrid)}>
                    {caseStudies.map((entry) => (
                      <WorkCard
                        key={entry.slug}
                        transitionName={titleTransitionName('works', entry.slug)}
                        href={entry.permalink}
                        eyebrow={entry.eyebrow ?? t('caseStudy')}
                        title={entry.title}
                        description={entry.description}
                        tech={entry.tech}
                        stat={entry.stat}
                        diagram={entry.diagram}
                        variant={entry.featured ? 'hero' : 'small'}
                        linkLabel={entry.featured ? t('readCaseStudy') : t('caseStudy')}
                      />
                    ))}
                  </div>
                </Group>
              )}

              {personal.length > 0 && (
                <Group id="personal-title" title={t('personal')} count={t('repos', { count: personal.length })}>
                  <div {...stylex.props(styles.compactGrid)}>
                    {personal.map((entry) => (
                      <ProjectCard key={entry.slug} project={entry} compact={!entry.featured} />
                    ))}
                  </div>
                </Group>
              )}

              {contributions.length > 0 && (
                <Group
                  id="open-source-title"
                  title={t('contribution')}
                  count={t('contributions', { count: contributions.length })}
                >
                  <div {...stylex.props(styles.compactGrid)}>
                    {contributions.map((entry) => (
                      <ProjectCard key={entry.slug} project={entry} compact={!entry.featured} />
                    ))}
                  </div>
                </Group>
              )}
            </>
          )}
        </Container>
      </section>
    </PageTransition>
  )
}
