import { Feed } from 'feed'

import { site } from '~/config/site'
import { routing } from '~/i18n/routing'
import { getNoteEntries } from '~/lib/content'
import { localizedUrl } from '~/lib/seo'

export function buildNoteFeed(): Feed {
  const entries = getNoteEntries(routing.defaultLocale)
  const author = { email: site.email, link: site.origin, name: site.name }
  const feed = new Feed({
    id: localizedUrl(routing.defaultLocale, '/notes'),
    title: site.title,
    description: site.description,
    link: localizedUrl(routing.defaultLocale, '/notes'),
    language: routing.defaultLocale,
    image: `${site.origin}${site.portrait}`,
    copyright: `© ${new Date().getFullYear()} ${site.name}`,
    updated: entries[0] ? new Date(entries[0].date) : undefined,
    feedLinks: {
      rss: `${site.origin}/feed.xml`
    },
    author
  })

  for (const entry of entries) {
    const url = localizedUrl(routing.defaultLocale, entry.permalink)
    feed.addItem({
      title: entry.title,
      id: url,
      link: url,
      description: entry.excerpt,
      date: new Date(entry.updated ?? entry.date),
      category: entry.tags.map((name) => ({ name })),
      author: [author]
    })
  }

  return feed
}
