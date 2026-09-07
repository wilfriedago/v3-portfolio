import  { type Metadata } from 'next'
import { notFound } from 'next/navigation'

import * as stylex from '@stylexjs/stylex'
import { getTranslations } from 'next-intl/server'

import { Container } from '~/components/atoms/container'
import { Prose } from '~/components/atoms/prose'
import { ReadingProgress } from '~/components/atoms/reading-progress'
import { AdjacentNav } from '~/components/molecules/adjacent-nav'
import { BackLink } from '~/components/molecules/back-link'
import { TagList } from '~/components/molecules/tag-list'
import { ArticleHeader } from '~/components/organisms/article-header'
import { Mdx } from '~/components/organisms/mdx'

import { site } from '~/config/site'
import  { type Locale } from '~/i18n/routing'
import { formatDate, getAdjacent, getWriting, getWritingEntries, localesFor, slugParams } from '~/lib/content'
import { localizedAlternates, localizedUrl } from '~/lib/seo'
import { color, font, fontSize, motion, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  dateline: { display: 'flex', gap: space.x4 },
  link: {
    alignItems: 'center',
    color: { ':hover': color.accent, default: color.fgMuted },
    display: 'inline-flex',
    gap: space.x1,
    transitionDuration: motion.fast,
    transitionProperty: 'color',
    transitionTimingFunction: motion.ease
  },
  links: { display: 'flex', flexWrap: 'wrap', fontFamily: font.mono, fontSize: fontSize.xs, gap: space.x4 },
  page: { paddingBlock: space.x16 }
})

/** Runs once per locale; returns only the slugs that exist in that language. */
export function generateStaticParams({ params }: { params: { locale: Locale } }) {
  return slugParams('writing', params.locale)
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: Locale; slug: string }>
}): Promise<Metadata> {
  const { locale, slug } = await params,
    entry = getWriting(locale, slug)
  if (!entry) {
    return {}
  }

  const url = localizedUrl(locale, entry.permalink),
    // Only advertise the languages this post has actually been translated into.
    translated = localesFor('writing', slug)
  return {
    alternates: localizedAlternates(locale, entry.permalink, translated),
    description: entry.excerpt,
    openGraph: {
      authors: [site.name],
      description: entry.excerpt,
      publishedTime: entry.date,
      tags: entry.tags,
      title: entry.title,
      type: 'article',
      url
    },
    title: entry.title,
    twitter: { card: 'summary_large_image', description: entry.excerpt, title: entry.title }
  }
}

export default async function WritingDetailPage({ params }: { params: Promise<{ locale: Locale; slug: string }> }) {
  const { locale, slug } = await params,
    entry = getWriting(locale, slug)
  if (!entry) {
    notFound()
  }

  const t = await getTranslations({ locale, namespace: 'writing' }),
    { prev, next } = getAdjacent(getWritingEntries(locale), entry.slug),
    externalLinks = [
      entry.liveUrl ? { href: entry.liveUrl, label: entry.liveLabel ?? 'Live demo' } : null,
      entry.pypiUrl ? { href: entry.pypiUrl, label: 'PyPI' } : null,
      entry.repo ? { href: entry.repo, label: 'GitHub' } : null
    ].filter((item) => item !== null),
    // Tells Google this is an article, who wrote it and when — the structured
    // data that plain meta tags cannot express.
    jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      author: { '@type': 'Person', name: site.name, url: site.origin },
      dateModified: entry.date,
      datePublished: entry.date,
      description: entry.excerpt,
      headline: entry.title,
      inLanguage: locale,
      keywords: entry.tags.join(', '),
      mainEntityOfPage: `${site.origin}${entry.permalink}`,
      wordCount: entry.metadata.wordCount
    }

  return (
    <article {...stylex.props(styles.page)}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ReadingProgress />
      {/* Narrow: header and prose share one reading column. */}
      <Container narrow>
        <BackLink href="/writing">{t('backToAll')}</BackLink>

        <ArticleHeader
          eyebrow={
            <span {...stylex.props(styles.dateline)}>
              <span>{formatDate(entry.date, locale)}</span>
              <span>{t('readTime', { minutes: Math.max(1, Math.round(entry.metadata.readingTime)) })}</span>
            </span>
          }
          title={entry.title}
          description={entry.excerpt}
          meta={
            <>
              <TagList tags={entry.tags} prefix="#" hrefFor={(tag) => `/writing?tag=${encodeURIComponent(tag)}`} />
              {externalLinks.length > 0 ? (
                <div {...stylex.props(styles.links)}>
                  {externalLinks.map((item) => (
                    <a key={item.href} href={item.href} target="_blank" rel="noreferrer" {...stylex.props(styles.link)}>
                      {item.label} <span aria-hidden="true">↗</span>
                    </a>
                  ))}
                </div>
              ) : null}
            </>
          }
        />

        <Prose>
          <Mdx code={entry.code} />
        </Prose>

        <AdjacentNav
          label={t('adjacent')}
          prevLabel={t('newer')}
          nextLabel={t('older')}
          prev={prev ? { href: prev.permalink, title: prev.title } : undefined}
          next={next ? { href: next.permalink, title: next.title } : undefined}
        />
      </Container>
    </article>
  )
}
