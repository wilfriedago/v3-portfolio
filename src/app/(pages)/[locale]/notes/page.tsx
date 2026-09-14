import { ViewTransition } from 'react'

import { type Metadata } from 'next'

import * as stylex from '@stylexjs/stylex'
import { getTranslations } from 'next-intl/server'

import { Container } from '~/components/atoms/container'
import { EmptyState } from '~/components/atoms/empty-state'
import { JsonLd } from '~/components/atoms/json-ld'
import { PageTransition } from '~/components/atoms/page-transition'
import { FilterBar } from '~/components/molecules/filter-bar'
import { type FilterOption } from '~/components/molecules/filter-bar'
import { NoteItem } from '~/components/molecules/note-item'
import { PageHeader } from '~/components/organisms/page-header'

import { routing } from '~/i18n/routing'
import { type Locale } from '~/i18n/routing'
import { collectTags, formatDate, getNoteEntries } from '~/lib/content'
import { pageAlternates } from '~/lib/markdown/discovery'
import { createListingGraph } from '~/lib/schema'
import { localizedUrl } from '~/lib/seo'
import { titleTransitionName } from '~/lib/view-transitions'
import { space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  list: { display: 'grid', gap: space.x2 },
  page: { paddingBlock: space.x20 }
})

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'notes' })
  const path = '/notes'

  return {
    alternates: pageAlternates(locale, path),
    description: t('description'),
    openGraph: { description: t('description'), title: t('title'), type: 'website', url: localizedUrl(locale, path) },
    title: t('title')
  }
}

export default async function NoteIndexPage({
  params,
  searchParams
}: {
  params: Promise<{ locale: Locale }>
  searchParams: Promise<{ tag?: string }>
}) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'notes' })
  const tNav = await getTranslations({ locale, namespace: 'nav' })
  const { tag: selectedTag } = await searchParams
  const all = getNoteEntries(locale)
  const entries = selectedTag ? all.filter((entry) => entry.tags.includes(selectedTag)) : all
  const filters: FilterOption[] = [
    { active: !selectedTag, href: '/notes', label: t('all'), value: 'all' },
    ...collectTags(all).map((tag) => ({
      value: tag,
      label: `#${tag}`,
      // An active chip toggles the filter back off.
      href: selectedTag === tag ? '/notes' : `/notes?tag=${encodeURIComponent(tag)}`,
      active: selectedTag === tag
    }))
  ]

  return (
    <PageTransition>
      <section aria-labelledby="notes-index-title" {...stylex.props(styles.page)}>
        {/* The unfiltered collection: a filtered view canonicalises to this page. */}
        <JsonLd
          graph={createListingGraph(
            locale,
            '/notes',
            { description: t('description'), name: t('title') },
            all.map((entry) => ({ name: entry.title, path: entry.permalink }))
          )}
        />
        <Container>
          <PageHeader eyebrow={tNav('notes')} title={t('title')} titleId="notes-index-title" intro={t('intro')}>
            <FilterBar label={t('filterLabel')} options={filters} />
          </PageHeader>

          {entries.length === 0 ? (
            <EmptyState>{selectedTag ? t('emptyFiltered', { tag: selectedTag }) : t('empty')}</EmptyState>
          ) : (
            <div {...stylex.props(styles.list)}>
              {/* Each note is keyed: filtering by tag is a navigation, so
                surviving items slide to their new positions rather than the
                list snapping. The named title inside pairs across routes. */}
              {entries.map((entry) => (
                <ViewTransition key={entry.slug}>
                  <NoteItem
                    href={entry.permalink}
                    transitionName={titleTransitionName('notes', entry.slug)}
                    date={formatDate(entry.date, locale)}
                    title={entry.title}
                    excerpt={entry.excerpt}
                    readTime={t('readTime', { minutes: Math.max(1, Math.round(entry.metadata.readingTime)) })}
                  />
                </ViewTransition>
              ))}
            </div>
          )}
        </Container>
      </section>
    </PageTransition>
  )
}
