import { describe, expect, it } from 'vitest'

import { site } from '~/config/site'
import { localizedAlternates, localizedUrl } from '~/lib/seo'

describe(localizedUrl, () => {
  it('serves the default locale without a prefix', () => {
    expect(localizedUrl('en', '/notes')).toBe(`${site.origin}/notes`)
  })

  it('prefixes every other locale', () => {
    expect(localizedUrl('fr', '/notes')).toBe(`${site.origin}/fr/notes`)
    expect(localizedUrl('de', '/notes')).toBe(`${site.origin}/de/notes`)
  })

  it('never produces a bare origin with no path', () => {
    expect(localizedUrl('en')).toBe(`${site.origin}/`)
  })
})

describe(localizedAlternates, () => {
  it('points the canonical at the current locale, not the default', () => {
    expect(localizedAlternates('fr', '/notes').canonical).toBe(`${site.origin}/fr/notes`)
  })

  it('lists every language plus x-default', () => {
    const { languages } = localizedAlternates('en', '/notes')
    expect(Object.keys(languages).toSorted()).toStrictEqual(['de', 'en', 'fr', 'x-default'])
    expect(languages['x-default']).toBe(`${site.origin}/notes`)
  })

  it('omits languages a page has not been translated into', () => {
    const { languages } = localizedAlternates('en', '/notes', ['en', 'fr'])
    expect(Object.keys(languages).toSorted()).toStrictEqual(['en', 'fr', 'x-default'])
  })
})
