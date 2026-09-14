import { type Metadata } from 'next'
import { notFound } from 'next/navigation'

import * as stylex from '@stylexjs/stylex'
import { ArrowUpRightIcon } from 'lucide-react'
import { getTranslations } from 'next-intl/server'

import { Container } from '~/components/atoms/container'
import { JsonLd } from '~/components/atoms/json-ld'
import { PageTransition } from '~/components/atoms/page-transition'
import { Prose } from '~/components/atoms/prose'
import { ReadingProgress } from '~/components/atoms/reading-progress'
import { AdjacentNav } from '~/components/molecules/adjacent-nav'
import { BackLink } from '~/components/molecules/back-link'
import { TableOfContents } from '~/components/molecules/table-of-contents'
import { TagList } from '~/components/molecules/tag-list'
import { ArticleHeader } from '~/components/organisms/article-header'
import { Mdx } from '~/components/organisms/mdx'

import { site } from '~/config/site'
import { type Locale } from '~/i18n/routing'
import { formatDate, getAdjacent, getNote, getNoteEntries, localesFor, slugParams } from '~/lib/content'
import { pageAlternates } from '~/lib/markdown/discovery'
import { createNoteGraph } from '~/lib/schema'
import { localizedUrl } from '~/lib/seo'
import { titleTransitionName } from '~/lib/view-transitions'
import { icon } from '~/styles/icon'
import { color, font, fontSize, motion, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  column: {
    position: 'relative'
  },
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

export function generateStaticParams({ params }: { params: { locale: Locale } }) {
  return slugParams('notes', params.locale)
}

export interface NextPageParams {
  locale: Locale
  slug: string
}

export async function generateMetadata({ params }: { params: Promise<NextPageParams> }): Promise<Metadata> {
  const { locale, slug } = await params
  const entry = getNote(locale, slug)
  if (!entry) {
    return {}
  }

  const url = localizedUrl(locale, entry.permalink)
  const translated = localesFor('notes', slug)

  return {
    title: entry.title,
    description: entry.excerpt,
    alternates: pageAlternates(locale, entry.permalink, translated),
    openGraph: {
      authors: [site.name],
      description: entry.excerpt,
      publishedTime: entry.date,
      tags: entry.tags,
      title: entry.title,
      type: 'article',
      url
    },
    twitter: {
      card: 'summary_large_image',
      description: entry.excerpt,
      title: entry.title
    }
  }
}

export default async function NoteDetailPage({ params }: { params: Promise<NextPageParams> }) {
  const { locale, slug } = await params

  const entry = getNote(locale, slug)
  if (!entry) {
    notFound()
  }

  const t = await getTranslations({ locale, namespace: 'notes' })
  const { prev, next } = getAdjacent(getNoteEntries(locale), entry.slug)
  const externalLinks = [
    entry.liveUrl ? { href: entry.liveUrl, label: entry.liveLabel ?? 'Live demo' } : null,
    entry.pypiUrl ? { href: entry.pypiUrl, label: 'PyPI' } : null,
    entry.repo ? { href: entry.repo, label: 'GitHub' } : null
  ].filter((item) => item !== null)

  return (
    <PageTransition>
      <article {...stylex.props(styles.page)}>
        <JsonLd graph={createNoteGraph(locale, entry, { name: t('title'), path: '/notes' })} />
        <ReadingProgress />

        <Container narrow style={styles.column}>
          <TableOfContents entries={entry.toc} />

          <BackLink href="/notes">{t('backToAll')}</BackLink>

          <ArticleHeader
            transitionName={titleTransitionName('notes', entry.slug)}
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
                <TagList tags={entry.tags} prefix="#" hrefFor={(tag) => `/notes?tag=${encodeURIComponent(tag)}`} />
                {externalLinks.length > 0 && (
                  <div {...stylex.props(styles.links)}>
                    {externalLinks.map((item) => (
                      <a
                        key={item.href}
                        href={item.href}
                        target="_blank"
                        rel="noreferrer"
                        {...stylex.props(styles.link)}
                      >
                        {item.label} <ArrowUpRightIcon aria-hidden="true" {...stylex.props(icon.inline)} />
                      </a>
                    ))}
                  </div>
                )}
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
    </PageTransition>
  )
}
