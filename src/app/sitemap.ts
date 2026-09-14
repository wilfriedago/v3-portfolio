import { type MetadataRoute } from 'next'

import { site } from '~/config/site'
import { routing } from '~/i18n/routing'
import { type CollectionName, getWorkEntries, getNoteEntries, localesFor } from '~/lib/content'

const STATIC_PATHS = [
  { changeFrequency: 'weekly' as const, path: '', priority: 1 },
  { changeFrequency: 'monthly' as const, path: '/works', priority: 0.8 },
  { changeFrequency: 'weekly' as const, path: '/notes', priority: 0.8 },
  { changeFrequency: 'yearly' as const, path: '/about', priority: 0.5 },
  { changeFrequency: 'monthly' as const, path: '/now', priority: 0.6 },
  { changeFrequency: 'yearly' as const, path: '/uses', priority: 0.4 },
  { changeFrequency: 'yearly' as const, path: '/contact', priority: 0.5 }
]

/** The default locale is served unprefixed; the others carry their prefix. */
function url(locale: string, path: string): string {
  const prefix = locale === routing.defaultLocale ? '' : `/${locale}`
  return `${site.origin}${prefix}${path}` || `${site.origin}/`
}

/**
 * Tells search engines which URLs are translations of one another.
 *
 * `available` narrows the list to the languages a page was actually written in.
 * Static routes exist in all three because their copy comes from the message
 * catalogues; a content entry exists only where an MDX file does, and pointing
 * `hreflang` at a translation that 404s is worse than omitting it.
 */
function alternates(path: string, available: readonly string[] = routing.locales) {
  return {
    languages: Object.fromEntries(
      routing.locales.filter((locale) => available.includes(locale)).map((locale) => [locale, url(locale, path)])
    )
  }
}

/** The languages one content entry has been translated into. */
function entryAlternates(collection: CollectionName, slug: string, path: string) {
  return alternates(path, localesFor(collection, slug))
}

/**
 * Generated from the content layer and the locale list, so a new entry or a new
 * translation is in the sitemap the moment it exists.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()
  const entries: MetadataRoute.Sitemap = []

  for (const locale of routing.locales) {
    for (const route of STATIC_PATHS) {
      entries.push({
        alternates: alternates(route.path),
        changeFrequency: route.changeFrequency,
        lastModified: now,
        priority: route.priority,
        url: url(locale, route.path)
      })
    }

    for (const entry of getWorkEntries(locale)) {
      entries.push({
        alternates: entryAlternates('works', entry.slug, entry.permalink),
        changeFrequency: 'monthly',
        lastModified: new Date(entry.updated ?? entry.date),
        priority: 0.7,
        url: url(locale, entry.permalink)
      })
    }

    for (const entry of getNoteEntries(locale)) {
      entries.push({
        alternates: entryAlternates('notes', entry.slug, entry.permalink),
        changeFrequency: 'monthly',
        lastModified: new Date(entry.updated ?? entry.date),
        priority: 0.6,
        url: url(locale, entry.permalink)
      })
    }
  }

  return entries
}
