import { type Metadata } from 'next'
import { notFound } from 'next/navigation'

import * as stylex from '@stylexjs/stylex'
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
import { getAdjacent, getWork, getWorkEntries, localesFor, slugParams } from '~/lib/content'
import { localizedAlternates, localizedUrl } from '~/lib/seo'
import { titleTransitionName } from '~/lib/view-transitions'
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
  if (!entry) {
    return {}
  }

  const translated = localesFor('work', slug)
  return {
    alternates: localizedAlternates(locale, entry.permalink, translated),
    description: entry.description,
    openGraph: {
      authors: [site.name],
      description: entry.description,
      publishedTime: entry.date,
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

  return (
    <PageTransition>
      <article {...stylex.props(styles.page)}>
        <ReadingProgress />
        {/* Narrow: header and prose share one reading column. */}
        <Container narrow>
          <BackLink href="/work">{t('backToAll')}</BackLink>

          <ArticleHeader
            transitionName={titleTransitionName('work', entry.slug)}
            eyebrow={entry.eyebrow}
            title={entry.title}
            description={entry.description}
            diagram={entry.diagram && <WorkDiagram {...entry.diagram} />}
            meta={<TagList tags={entry.tech} hrefFor={(tech) => `/work?tech=${encodeURIComponent(tech)}`} />}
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
