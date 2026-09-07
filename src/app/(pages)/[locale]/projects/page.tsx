import * as stylex from '@stylexjs/stylex'
import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import type { ReactNode } from 'react'

import { Container } from '~/components/atoms/container'
import { EmptyState } from '~/components/atoms/empty-state'
import { FilterBar, type FilterOption } from '~/components/molecules/filter-bar'
import { PageHeader } from '~/components/organisms/page-header'
import { ProjectCard } from '~/components/organisms/project-card'
import { routing, type Locale } from '~/i18n/routing'
import { collectTags, getProjectEntries, type Project } from '~/lib/content'
import { localizedAlternates, localizedUrl } from '~/lib/seo'
import { media } from '~/styles/media.stylex'
import { color, font, fontSize, letterSpacing, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  page: { paddingBlock: space.x20 },
  filterStack: { display: 'flex', flexDirection: 'column', gap: space.x4 },
  group: { marginBottom: space.x16 },
  groupHeader: {
    display: 'flex',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: space.x4,
    marginBottom: space.x6,
    paddingBottom: space.x3,
    borderBottomWidth: '1px',
    borderBottomStyle: 'solid',
    borderBottomColor: color.border
  },
  groupTitle: { fontFamily: font.display, fontSize: fontSize.xl, color: color.fg },
  groupCount: {
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    letterSpacing: letterSpacing.wide,
    color: color.fgSubtle
  },
  featuredGrid: {
    display: 'grid',
    gridTemplateColumns: { default: 'repeat(2, 1fr)', [media.md]: '1fr' },
    gap: space.x6
  },
  compactGrid: {
    display: 'grid',
    gridTemplateColumns: { default: 'repeat(3, 1fr)', [media.lg]: 'repeat(2, 1fr)', [media.sm]: '1fr' },
    gap: space.x5
  }
})

type KindFilter = Project['kind'] | 'all'

function parseKind(value: string | undefined): KindFilter {
  return value === 'personal' || value === 'contribution' ? value : 'all'
}

/** Builds a /projects URL from the two independent filter axes. */
function projectsPath(kind: KindFilter, tag: string | null): string {
  const params = new URLSearchParams()
  if (kind !== 'all') params.set('kind', kind)
  if (tag) params.set('tag', tag)
  const query = params.toString()
  return query ? `/projects?${query}` : '/projects'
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
  const t = await getTranslations({ locale, namespace: 'projects' })
  const path = '/projects'

  return {
    title: t('title'),
    description: t('description'),
    alternates: localizedAlternates(locale, path),
    openGraph: { title: t('title'), description: t('description'), url: localizedUrl(locale, path), type: 'website' }
  }
}

export default async function ProjectsIndexPage({
  params,
  searchParams
}: {
  params: Promise<{ locale: Locale }>
  searchParams: Promise<{ kind?: string; tag?: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)

  const t = await getTranslations({ locale, namespace: 'projects' })
  const tNav = await getTranslations({ locale, namespace: 'nav' })
  const query = await searchParams
  const selectedKind = parseKind(query.kind)
  const selectedTag = query.tag ?? null

  const all = getProjectEntries(locale)
  const entries = all.filter((entry) => {
    const kindMatches = selectedKind === 'all' || entry.kind === selectedKind
    const tagMatches = !selectedTag || entry.tags.includes(selectedTag)
    return kindMatches && tagMatches
  })

  const featured = entries.filter((entry) => entry.featured)
  const personal = entries.filter((entry) => entry.kind === 'personal')
  const contributions = entries.filter((entry) => entry.kind === 'contribution')

  const kindOptions = [
    ['all', t('all')],
    ['personal', t('personal')],
    ['contribution', t('contribution')]
  ] as const

  const kindFilters: FilterOption[] = kindOptions.map(([kind, label]) => {
    const active = selectedKind === kind
    // An active chip other than "All" toggles the axis back off.
    const target: KindFilter = active && kind !== 'all' ? 'all' : kind
    return { value: kind, label, href: projectsPath(target, selectedTag), active }
  })

  const tagFilters: FilterOption[] = [
    { value: 'all-tags', label: t('allTags'), href: projectsPath(selectedKind, null), active: !selectedTag },
    ...collectTags(all).map((tag) => ({
      value: tag,
      label: `#${tag}`,
      href: projectsPath(selectedKind, selectedTag === tag ? null : tag),
      active: selectedTag === tag
    }))
  ]

  return (
    <section aria-labelledby="projects-index-title" {...stylex.props(styles.page)}>
      <Container>
        <PageHeader eyebrow={tNav('projects')} title={t('title')} titleId="projects-index-title" intro={t('intro')}>
          <div {...stylex.props(styles.filterStack)}>
            <FilterBar label={t('filterKind')} options={kindFilters} />
            <FilterBar label={t('filterTag')} options={tagFilters} />
          </div>
        </PageHeader>

        {entries.length === 0 ? (
          <EmptyState>{t('empty')}</EmptyState>
        ) : (
          <>
            {featured.length > 0 ? (
              <Group id="featured-title" title={t('featured')} count={t('picks', { count: featured.length })}>
                <div {...stylex.props(styles.featuredGrid)}>
                  {featured.map((entry) => (
                    <ProjectCard key={entry.slug} project={entry} />
                  ))}
                </div>
              </Group>
            ) : null}

            {personal.length > 0 ? (
              <Group id="personal-title" title={t('personal')} count={t('repos', { count: personal.length })}>
                <div {...stylex.props(styles.compactGrid)}>
                  {personal.map((entry) => (
                    <ProjectCard key={entry.slug} project={entry} compact />
                  ))}
                </div>
              </Group>
            ) : null}

            {contributions.length > 0 ? (
              <Group
                id="open-source-title"
                title={t('contribution')}
                count={t('contributions', { count: contributions.length })}
              >
                <div {...stylex.props(styles.compactGrid)}>
                  {contributions.map((entry) => (
                    <ProjectCard key={entry.slug} project={entry} compact />
                  ))}
                </div>
              </Group>
            ) : null}
          </>
        )}
      </Container>
    </section>
  )
}
