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
import { TagList } from '~/components/molecules/tag-list'
import { site } from '~/config/site'
import { slugParams, formatDate, getAdjacent, getWriting, getWritingEntries, localesFor } from '~/lib/content'
import { localizedAlternates, localizedUrl } from '~/lib/seo'
import type { Locale } from '~/i18n/routing'

import { color, font, fontSize, motion, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  page: { paddingBlock: space.x16 },
  dateline: { display: 'flex', gap: space.x4 },
  links: { display: 'flex', flexWrap: 'wrap', gap: space.x4, fontFamily: font.mono, fontSize: fontSize.xs },
  link: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: space.x1,
    color: { default: color.fgMuted, ':hover': color.accent },
    transitionProperty: 'color',
    transitionDuration: motion.fast,
    transitionTimingFunction: motion.ease
  }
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
  const { locale, slug } = await params
  const entry = getWriting(locale, slug)
  if (!entry) return {}

  const url = localizedUrl(locale, entry.permalink)
  // Only advertise the languages this post has actually been translated into.
  const translated = localesFor('writing', slug)
  return {
    title: entry.title,
    description: entry.excerpt,
    alternates: localizedAlternates(locale, entry.permalink, translated),
    openGraph: {
      type: 'article',
      title: entry.title,
      description: entry.excerpt,
      url,
      publishedTime: entry.date,
      authors: [site.name],
      tags: entry.tags
    },
    twitter: { card: 'summary_large_image', title: entry.title, description: entry.excerpt }
  }
}

export default async function WritingDetailPage({ params }: { params: Promise<{ locale: Locale; slug: string }> }) {
  const { locale, slug } = await params
  setRequestLocale(locale)

  const entry = getWriting(locale, slug)
  if (!entry) notFound()

  const t = await getTranslations({ locale, namespace: 'writing' })
  const { prev, next } = getAdjacent(getWritingEntries(locale), entry.slug)

  const externalLinks = [
    entry.liveUrl ? { href: entry.liveUrl, label: entry.liveLabel ?? 'Live demo' } : null,
    entry.pypiUrl ? { href: entry.pypiUrl, label: 'PyPI' } : null,
    entry.repo ? { href: entry.repo, label: 'GitHub' } : null
  ].filter((item) => item !== null)

  // Tells Google this is an article, who wrote it and when — the structured
  // data that plain meta tags cannot express.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: entry.title,
    description: entry.excerpt,
    datePublished: entry.date,
    dateModified: entry.date,
    keywords: entry.tags.join(', '),
    wordCount: entry.metadata.wordCount,
    inLanguage: locale,
    author: { '@type': 'Person', name: site.name, url: site.origin },
    mainEntityOfPage: `${site.origin}${entry.permalink}`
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
