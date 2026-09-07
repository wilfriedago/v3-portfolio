import * as stylex from '@stylexjs/stylex'
import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { Container } from '~/components/atoms/container'
import { EmptyState } from '~/components/atoms/empty-state'
import { FilterBar, type FilterOption } from '~/components/molecules/filter-bar'
import { PageHeader } from '~/components/organisms/page-header'
import { WritingItem } from '~/components/molecules/writing-item'
import { routing, type Locale } from '~/i18n/routing'
import { collectTags, formatDate, getWritingEntries } from '~/lib/content'
import { localizedAlternates, localizedUrl } from '~/lib/seo'
import { space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  page: { paddingBlock: space.x20 },
  list: { display: 'grid', gap: space.x2 }
})

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'writing' })
  const path = '/writing'

  return {
    title: t('title'),
    description: t('description'),
    alternates: localizedAlternates(locale, path),
    openGraph: { title: t('title'), description: t('description'), url: localizedUrl(locale, path), type: 'website' }
  }
}

export default async function WritingIndexPage({
  params,
  searchParams
}: {
  params: Promise<{ locale: Locale }>
  searchParams: Promise<{ tag?: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)

  const t = await getTranslations({ locale, namespace: 'writing' })
  const tNav = await getTranslations({ locale, namespace: 'nav' })
  const { tag: selectedTag } = await searchParams

  const all = getWritingEntries(locale)
  const entries = selectedTag ? all.filter((entry) => entry.tags.includes(selectedTag)) : all

  const filters: FilterOption[] = [
    { value: 'all', label: t('all'), href: '/writing', active: !selectedTag },
    ...collectTags(all).map((tag) => ({
      value: tag,
      label: `#${tag}`,
      // An active chip toggles the filter back off.
      href: selectedTag === tag ? '/writing' : `/writing?tag=${encodeURIComponent(tag)}`,
      active: selectedTag === tag
    }))
  ]

  return (
    <section aria-labelledby="writing-index-title" {...stylex.props(styles.page)}>
      <Container>
        <PageHeader eyebrow={tNav('writing')} title={t('title')} titleId="writing-index-title" intro={t('intro')}>
          <FilterBar label={t('filterLabel')} options={filters} />
        </PageHeader>

        {entries.length === 0 ? (
          <EmptyState>{selectedTag ? t('emptyFiltered', { tag: selectedTag }) : t('empty')}</EmptyState>
        ) : (
          <div {...stylex.props(styles.list)}>
            {entries.map((entry) => (
              <WritingItem
                key={entry.slug}
                href={entry.permalink}
                date={formatDate(entry.date, locale)}
                title={entry.title}
                excerpt={entry.excerpt}
                readTime={t('readTime', { minutes: Math.max(1, Math.round(entry.metadata.readingTime)) })}
              />
            ))}
          </div>
        )}
      </Container>
    </section>
  )
}
