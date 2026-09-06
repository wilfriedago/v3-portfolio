import * as stylex from '@stylexjs/stylex'
import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { AdjacentNav } from '~/components/molecules/adjacent-nav'
import { ArticleHeader } from '~/components/organisms/article-header'
import { BackLink } from '~/components/molecules/back-link'
import { Container } from '~/components/atoms/container'
import { Mdx } from '~/components/organisms/mdx'
import { Prose } from '~/components/atoms/prose'
import { ReadingProgress } from '~/components/atoms/reading-progress'
import { Stat } from '~/components/molecules/stat'
import { TagList } from '~/components/molecules/tag-list'
import { WorkDiagram } from '~/components/molecules/work-diagram'
import { site } from '~/config/site'
import type { Locale } from '~/i18n/routing'
import { slugParams, getAdjacent, getWork, getWorkEntries, localesFor } from '~/lib/content'
import { localizedAlternates, localizedUrl } from '~/lib/seo'

import { space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  page: { paddingBlock: space.x16 }
})

export function generateStaticParams({ params }: { params: { locale: Locale } }) {
  return slugParams('work', params.locale)
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: Locale; slug: string }>
}): Promise<Metadata> {
  const { locale, slug } = await params
  const entry = getWork(locale, slug)
  if (!entry) return {}

  const translated = localesFor('work', slug)
  return {
    title: entry.title,
    description: entry.description,
    alternates: localizedAlternates(locale, entry.permalink, translated),
    openGraph: {
      type: 'article',
      title: entry.title,
      description: entry.description,
      url: localizedUrl(locale, entry.permalink),
      publishedTime: entry.date,
      authors: [site.name]
    },
    twitter: { card: 'summary_large_image', title: entry.title, description: entry.description }
  }
}

export default async function WorkDetailPage({ params }: { params: Promise<{ locale: Locale; slug: string }> }) {
  const { locale, slug } = await params
  setRequestLocale(locale)

  const entry = getWork(locale, slug)
  if (!entry) notFound()

  const t = await getTranslations({ locale, namespace: 'work' })
  const { prev, next } = getAdjacent(getWorkEntries(locale), entry.slug)

  return (
    <article {...stylex.props(styles.page)}>
      <ReadingProgress />
      {/* Narrow: header and prose share one reading column. */}
      <Container narrow>
        <BackLink href="/work">{t('backToAll')}</BackLink>

        <ArticleHeader
          eyebrow={entry.eyebrow}
          title={entry.title}
          description={entry.description}
          diagram={entry.diagram ? <WorkDiagram {...entry.diagram} /> : null}
          meta={<TagList tags={entry.tech} hrefFor={(tech) => `/work?tech=${encodeURIComponent(tech)}`} />}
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
