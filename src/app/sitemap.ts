import type { MetadataRoute } from 'next'

import { site } from '~/config/site'
import { routing } from '~/i18n/routing'
import { getProjectEntries, getWorkEntries, getWritingEntries } from '~/lib/content'

const STATIC_PATHS = [
  { path: '', changeFrequency: 'weekly' as const, priority: 1 },
  { path: '/work', changeFrequency: 'monthly' as const, priority: 0.8 },
  { path: '/projects', changeFrequency: 'monthly' as const, priority: 0.7 },
  { path: '/writing', changeFrequency: 'weekly' as const, priority: 0.8 },
  { path: '/about', changeFrequency: 'yearly' as const, priority: 0.5 },
  { path: '/now', changeFrequency: 'monthly' as const, priority: 0.6 },
  { path: '/uses', changeFrequency: 'yearly' as const, priority: 0.4 }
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
  const now = new Date()
  const entries: MetadataRoute.Sitemap = []

  for (const locale of routing.locales) {
    for (const route of STATIC_PATHS) {
      entries.push({
        url: url(locale, route.path),
        lastModified: now,
        changeFrequency: route.changeFrequency,
        priority: route.priority,
        alternates: alternates(route.path)
      })
    }

    for (const entry of getWorkEntries(locale)) {
      entries.push({
        url: url(locale, entry.permalink),
        lastModified: new Date(entry.date),
        changeFrequency: 'monthly',
        priority: 0.7,
        alternates: alternates(entry.permalink)
      })
    }

    for (const entry of getWritingEntries(locale)) {
      entries.push({
        url: url(locale, entry.permalink),
        lastModified: new Date(entry.date),
        changeFrequency: 'monthly',
        priority: 0.6,
        alternates: alternates(entry.permalink)
      })
    }

    for (const entry of getProjectEntries(locale)) {
      entries.push({
        url: url(locale, entry.permalink),
        lastModified: now,
        changeFrequency: 'monthly',
        priority: 0.5,
        alternates: alternates(entry.permalink)
      })
    }
  }

  return entries
}
