import { type ReactNode } from 'react'

import { type Metadata } from 'next'

import * as stylex from '@stylexjs/stylex'
import { getTranslations } from 'next-intl/server'

import { Container } from '~/components/atoms/container'
import { EmptyState } from '~/components/atoms/empty-state'
import { PageTransition } from '~/components/atoms/page-transition'
import { FilterBar } from '~/components/molecules/filter-bar'
import { type FilterOption } from '~/components/molecules/filter-bar'
import { PageHeader } from '~/components/organisms/page-header'
import { ProjectCard } from '~/components/organisms/project-card'

import { routing } from '~/i18n/routing'
import { type Locale } from '~/i18n/routing'
import { collectTags, getProjectEntries } from '~/lib/content'
import { type Project } from '~/lib/content'
import { localizedAlternates, localizedUrl } from '~/lib/seo'
import { media } from '~/styles/media.stylex'
import { color, font, fontSize, letterSpacing, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  compactGrid: {
    display: 'grid',
    gap: space.x5,
    gridTemplateColumns: { default: 'repeat(3, 1fr)', [media.lg]: 'repeat(2, 1fr)', [media.sm]: '1fr' }
  },
  featuredGrid: {
    display: 'grid',
    gap: space.x6,
    gridTemplateColumns: { default: 'repeat(2, 1fr)', [media.md]: '1fr' }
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

type KindFilter = Project['kind'] | 'all'

function parseKind(value: string | undefined): KindFilter {
  return value === 'personal' || value === 'contribution' ? value : 'all'
}

/** Builds a /projects URL from the two independent filter axes. */
function projectsPath(kind: KindFilter, tag: string | null): string {
  const params = new URLSearchParams()
  if (kind !== 'all') {
    params.set('kind', kind)
  }
  if (tag) {
    params.set('tag', tag)
  }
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
    alternates: localizedAlternates(locale, path),
    description: t('description'),
    openGraph: { description: t('description'), title: t('title'), type: 'website', url: localizedUrl(locale, path) },
    title: t('title')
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
    return { active, href: projectsPath(target, selectedTag), label, value: kind }
  })
  const tagFilters: FilterOption[] = [
    { active: !selectedTag, href: projectsPath(selectedKind, null), label: t('allTags'), value: 'all-tags' },
    ...collectTags(all).map((tag) => ({
      active: selectedTag === tag,
      href: projectsPath(selectedKind, selectedTag === tag ? null : tag),
      label: `#${tag}`,
      value: tag
    }))
  ]

  return (
    <PageTransition>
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
              {featured.length > 0 && (
                <Group id="featured-title" title={t('featured')} count={t('picks', { count: featured.length })}>
                  <div {...stylex.props(styles.featuredGrid)}>
                    {featured.map((entry) => (
                      <ProjectCard key={entry.slug} project={entry} />
                    ))}
                  </div>
                </Group>
              )}

              {personal.length > 0 && (
                <Group id="personal-title" title={t('personal')} count={t('repos', { count: personal.length })}>
                  <div {...stylex.props(styles.compactGrid)}>
                    {personal.map((entry) => (
                      <ProjectCard key={entry.slug} project={entry} compact />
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
                      <ProjectCard key={entry.slug} project={entry} compact />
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
