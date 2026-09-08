import { describe, expect, it } from 'vitest'

import { site } from '~/config/site'
import { routing } from '~/i18n/routing'
import { getNoteEntries } from '~/lib/content'
import { buildNoteFeed } from '~/lib/feed'

const entries = getNoteEntries(routing.defaultLocale)

describe('notes feed', () => {
  it('emits well-formed RSS', () => {
    const xml = buildNoteFeed().rss2()
    const doc = new DOMParser().parseFromString(xml, 'application/xml')
    expect(doc.querySelector('parsererror')).toBeNull()
    expect(doc.documentElement.tagName).toBe('rss')
  })

  it('carries the channel metadata a reader needs', () => {
    const doc = new DOMParser().parseFromString(buildNoteFeed().rss2(), 'application/xml')
    expect(doc.querySelector('channel > title')?.textContent).toBe(site.title)
    expect(doc.querySelector('channel > link')?.textContent).toBe(`${site.origin}/notes`)
    expect(doc.querySelector('channel > language')?.textContent).toBe(routing.defaultLocale)
  })

  it('includes every published entry, with absolute links', () => {
    const doc = new DOMParser().parseFromString(buildNoteFeed().rss2(), 'application/xml')
    const items = [...doc.querySelectorAll('item')]
    expect(items).toHaveLength(entries.length)

    for (const item of items) {
      expect(item.querySelector('link')?.textContent).toMatch(new RegExp(`^${site.origin}/notes/`))
      expect(item.querySelector('title')?.textContent).toBeTruthy()
      expect(item.querySelector('pubDate')?.textContent).toBeTruthy()
    }
  })

  it('is the default locale only, so subscribers get one canonical feed', () => {
    const doc = new DOMParser().parseFromString(buildNoteFeed().rss2(), 'application/xml')
    const titles = [...doc.querySelectorAll('item > title')].map((n) => n.textContent)
    // The French translation shares a slug but has a different title.
    const frenchTitles = getNoteEntries('fr').map((e) => e.title)
    for (const french of frenchTitles) {
      expect(titles).not.toContain(french)
    }
  })

  it('renders Atom and JSON Feed from the same source', () => {
    const feed = buildNoteFeed()
    expect(feed.atom1()).toContain('<feed xmlns="http://www.w3.org/2005/Atom">')

    const json = JSON.parse(feed.json1()) as { items: { url: string }[] }
    expect(json.items).toHaveLength(entries.length)
  })
})
