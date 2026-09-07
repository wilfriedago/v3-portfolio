import  { type MetadataRoute } from 'next'

import { site } from '~/config/site'
import { routing } from '~/i18n/routing'
import { getProjectEntries, getWorkEntries, getWritingEntries } from '~/lib/content'

const STATIC_PATHS = [
  { changeFrequency: 'weekly' as const, path: '', priority: 1 },
  { changeFrequency: 'monthly' as const, path: '/work', priority: 0.8 },
  { changeFrequency: 'monthly' as const, path: '/projects', priority: 0.7 },
  { changeFrequency: 'weekly' as const, path: '/writing', priority: 0.8 },
  { changeFrequency: 'yearly' as const, path: '/about', priority: 0.5 },
  { changeFrequency: 'monthly' as const, path: '/now', priority: 0.6 },
  { changeFrequency: 'yearly' as const, path: '/uses', priority: 0.4 }
]

/** The default locale is served unprefixed; the others carry their prefix. */
function url(locale: string, path: string): string {
  const prefix = locale === routing.defaultLocale ? '' : `/${locale}`
  return `${site.origin}${prefix}${path}` || `${site.origin}/`
}

/** Tells search engines which URLs are translations of one another. */
function alternates(path: string) {
  return {
    languages: Object.fromEntries(routing.locales.map((locale) => [locale, url(locale, path)]))
  }
}

/**
 * Generated from the content layer and the locale list, so a new entry or a new
 * translation is in the sitemap the moment it exists.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date(),
    entries: MetadataRoute.Sitemap = []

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
        alternates: alternates(entry.permalink),
        changeFrequency: 'monthly',
        lastModified: new Date(entry.date),
        priority: 0.7,
        url: url(locale, entry.permalink)
      })
    }

    for (const entry of getWritingEntries(locale)) {
      entries.push({
        alternates: alternates(entry.permalink),
        changeFrequency: 'monthly',
        lastModified: new Date(entry.date),
        priority: 0.6,
        url: url(locale, entry.permalink)
      })
    }

    for (const entry of getProjectEntries(locale)) {
      entries.push({
        alternates: alternates(entry.permalink),
        changeFrequency: 'monthly',
        lastModified: now,
        priority: 0.5,
        url: url(locale, entry.permalink)
      })
    }
  }

  return entries
}
