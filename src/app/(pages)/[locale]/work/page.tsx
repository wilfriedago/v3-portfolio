import * as stylex from '@stylexjs/stylex'
import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { Container } from '~/components/atoms/container'
import { EmptyState } from '~/components/atoms/empty-state'
import { FilterBar, type FilterOption } from '~/components/molecules/filter-bar'
import { PageHeader } from '~/components/organisms/page-header'
import { WorkCard } from '~/components/organisms/work-card'
import { routing, type Locale } from '~/i18n/routing'
import { collectTech, getWorkEntries } from '~/lib/content'
import { localizedAlternates, localizedUrl } from '~/lib/seo'
import { space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  page: { paddingBlock: space.x20 },
  grid: { display: 'grid', gap: space.x6 }
})

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'work' })
  const path = '/work'

  return {
    title: t('title'),
    description: t('description'),
    alternates: localizedAlternates(locale, path),
    openGraph: { title: t('title'), description: t('description'), url: localizedUrl(locale, path), type: 'website' }
  }
}

export default async function WorkIndexPage({
  params,
  searchParams
}: {
  params: Promise<{ locale: Locale }>
  searchParams: Promise<{ tech?: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)

  const t = await getTranslations({ locale, namespace: 'work' })
  const tNav = await getTranslations({ locale, namespace: 'nav' })
  const tProjects = await getTranslations({ locale, namespace: 'projects' })
  const { tech: selectedTech } = await searchParams

  const all = getWorkEntries(locale)
  const entries = selectedTech ? all.filter((entry) => entry.tech.includes(selectedTech)) : all

  const filters: FilterOption[] = [
    { value: 'all', label: tProjects('all'), href: '/work', active: !selectedTech },
    ...collectTech(all).map((tech) => ({
      value: tech,
      href: selectedTech === tech ? '/work' : `/work?tech=${encodeURIComponent(tech)}`,
      active: selectedTech === tech
    }))
  ]

  return (
    <section aria-labelledby="work-index-title" {...stylex.props(styles.page)}>
      <Container>
        <PageHeader eyebrow={tNav('work')} title={t('title')} titleId="work-index-title" intro={t('intro')}>
          <FilterBar label={t('filterLabel')} options={filters} />
        </PageHeader>

        {entries.length === 0 ? (
          <EmptyState>{selectedTech ? t('emptyFiltered', { tech: selectedTech }) : t('empty')}</EmptyState>
        ) : (
          <div {...stylex.props(styles.grid)}>
            {entries.map((entry) => (
              <WorkCard
                key={entry.slug}
                href={entry.permalink}
                eyebrow={entry.eyebrow}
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
        )}
      </Container>
    </section>
  )
}
