import { Feed } from 'feed'

import { site } from '~/config/site'
import { routing } from '~/i18n/routing'
import { getWritingEntries } from '~/lib/content'
import { localizedUrl } from '~/lib/seo'

/**
 * Builds the syndication feed for the writing collection.
 *
 * One feed, in the default language: subscribers expect a single canonical
 * feed, and a per-locale feed would fragment the audience for the same posts.
 *
 * Returns the `Feed` object rather than a serialised string so a route can pick
 * its format — `rss2()`, `atom1()` or `json1()` all render the same content.
 */
export function buildWritingFeed(): Feed {
  const entries = getWritingEntries(routing.defaultLocale),
    author = { email: site.email, link: site.origin, name: site.name },
    feed = new Feed({
      id: localizedUrl(routing.defaultLocale, '/writing'),
      title: site.title,
      description: site.description,
      link: localizedUrl(routing.defaultLocale, '/writing'),
      language: routing.defaultLocale,
      copyright: `© ${new Date().getFullYear()} ${site.name}`,
      // The newest post, not the build time: a feed that changes on every deploy
      // Tells readers something happened when nothing did.
      updated: entries[0] ? new Date(entries[0].date) : undefined,
      feedLinks: {
        rss: `${site.origin}/feed`
      },
      author
    })

  for (const entry of entries) {
    const url = localizedUrl(routing.defaultLocale, entry.permalink)
    feed.addItem({
      title: entry.title,
      // An explicit `id` is what Atom and JSON Feed key entries on. It also
      // Makes RSS emit `isPermaLink="false"`, which is deliberate: readers then
      // Treat it as a stable opaque id rather than a URL to re-fetch, so the
      // Entry survives a future change of permalink.
      id: url,
      link: url,
      description: entry.excerpt,
      date: new Date(entry.date),
      category: entry.tags.map((name) => ({ name })),
      author: [author]
    })
  }

  return feed
}
