import { type ArticleLeaf, type BlogPostingLeaf } from 'schema-dts'

import { employmentForCaseStudy } from '~/config/profile'
import { type Locale } from '~/i18n/routing'
import { type Note, type Work } from '~/lib/content'
import { type Identified, PERSON_ID, WEBSITE_ID, entityId, organizationId, pageId, ref } from '~/lib/schema/ids'
import { canonicalUrl } from '~/lib/seo'

/**
 * Velite normalises an `isodate` to a full UTC timestamp, so `2024-08-01` comes
 * back as `2024-08-01T00:00:00.000Z`. The content stated a day, not a moment;
 * publishing the midnight is precision nobody wrote down, so it is trimmed back
 * to the date the frontmatter actually carries.
 */
function asDate(value: string): string {
  return value.slice(0, 10)
}

/** `8.4` minutes of reading becomes `PT9M`: ISO 8601 durations take no fractions. */
function minutesAsDuration(minutes: number): string {
  return `PT${Math.max(1, Math.round(minutes))}M`
}

/**
 * A note.
 *
 * `dateModified` falls back to the publication date only when the entry has
 * never declared an update, which is the honest reading of a post nobody has
 * touched since publishing it. The optional `updated` field in the content
 * schema is what lets a revised post say so.
 */
export function createArticleSchema(entry: Note, locale: Locale): Identified<BlogPostingLeaf> {
  return {
    '@type': 'BlogPosting',
    '@id': entityId(locale, entry.permalink, 'article'),
    author: ref(PERSON_ID),
    dateModified: asDate(entry.updated ?? entry.date),
    datePublished: asDate(entry.date),
    description: entry.excerpt,
    headline: entry.title,
    inLanguage: locale,
    isPartOf: ref(WEBSITE_ID),
    mainEntityOfPage: ref(pageId(locale, entry.permalink)),
    publisher: ref(PERSON_ID),
    timeRequired: minutesAsDuration(entry.metadata.readingTime),
    url: canonicalUrl(locale, entry.permalink),
    wordCount: entry.metadata.wordCount,
    ...(entry.tags.length > 0 && { keywords: entry.tags })
  }
}

/**
 * A case study.
 *
 * `Article` rather than `BlogPosting`: these are write-ups of work done, not
 * posts in a feed, and they are not in the RSS feed either. `about` points at
 * the employer the work was done for, which is the subject the page's eyebrow
 * names in the reader's own language — the same fact, said once for machines.
 */
export function createCaseStudySchema(entry: Work, locale: Locale): Identified<ArticleLeaf> {
  const employment = employmentForCaseStudy(entry.slug)

  return {
    '@type': 'Article',
    '@id': entityId(locale, entry.permalink, 'article'),
    author: ref(PERSON_ID),
    dateModified: asDate(entry.updated ?? entry.date),
    datePublished: asDate(entry.date),
    description: entry.description,
    headline: entry.title,
    inLanguage: locale,
    isPartOf: ref(WEBSITE_ID),
    mainEntityOfPage: ref(pageId(locale, entry.permalink)),
    publisher: ref(PERSON_ID),
    url: canonicalUrl(locale, entry.permalink),
    ...(entry.tech.length > 0 && { keywords: entry.tech }),
    ...(employment && { about: ref(organizationId(employment.organization.id)) })
  }
}
