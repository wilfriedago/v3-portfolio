import { describe, expect, it } from 'vitest';
import { routing } from '~/i18n/routing'
import {
  collectTags,
  getAdjacent,
  getProjectEntries,
  getWorkEntries,
  getWritingEntries,
  localesFor,
  slugParams
} from '~/lib/content'

describe('content layer', () => {
  it.each(routing.locales)('exposes entries for %s', (locale) => {
    expect(getWritingEntries(locale).length).toBeGreaterThan(0)
    expect(getWorkEntries(locale).length).toBeGreaterThan(0)
    expect(getProjectEntries(locale).length).toBeGreaterThan(0)
  })

  it.each(routing.locales)('only returns %s entries for that locale', (locale) => {
    for (const entry of getWritingEntries(locale)) {
      expect(entry.locale).toBe(locale)
    }
  })

  it('translates the same slug across every locale', () => {
    expect(localesFor('writing', 'hello-world').toSorted()).toStrictEqual([...routing.locales].toSorted())
  })

  it('builds static params per locale, not per locale-pair', () => {
    const params = slugParams('writing', 'fr')
    expect(params.length).toBeGreaterThan(0)
    // A nested generateStaticParams must return only its own segment.
    expect(Object.keys(params[0]!)).toStrictEqual(['slug'])
  })

  it('titles differ between locales, proving content is not shared', () => {
    const en = getWritingEntries('en')[0],
      fr = getWritingEntries('fr')[0]
    expect(en?.slug).toBe(fr?.slug)
    expect(en?.title).not.toBe(fr?.title)
  })

  it('derives permalinks without a locale prefix', () => {
    for (const locale of routing.locales) {
      for (const entry of getWritingEntries(locale)) {
        expect(entry.permalink).toBe(`/writing/${entry.slug}`)
      }
    }
  })
})

describe(getAdjacent, () => {
  const entries = [{ slug: 'a' }, { slug: 'b' }, { slug: 'c' }]

  it('returns both neighbours in the middle', () => {
    expect(getAdjacent(entries, 'b')).toStrictEqual({ next: { slug: 'c' }, prev: { slug: 'a' } })
  })

  it('omits the missing neighbour at each end', () => {
    expect(getAdjacent(entries, 'a').prev).toBeUndefined()
    expect(getAdjacent(entries, 'c').next).toBeUndefined()
  })

  it('returns nothing for an unknown slug', () => {
    expect(getAdjacent(entries, 'zzz')).toStrictEqual({})
  })
})

describe(collectTags, () => {
  it('de-duplicates and sorts', () => {
    expect(collectTags([{ tags: ['b', 'a'] }, { tags: ['a', 'c'] }])).toStrictEqual(['a', 'b', 'c'])
  })
})
