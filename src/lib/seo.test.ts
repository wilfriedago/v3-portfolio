import { describe, expect, it } from 'vitest'

import { site } from '~/config/site'
import { localizedAlternates, localizedUrl } from '~/lib/seo'

describe(localizedUrl, () => {
  it('serves the default locale without a prefix', () => {
    expect(localizedUrl('en', '/writing')).toBe(`${site.origin}/writing`)
  })

  it('prefixes every other locale', () => {
    expect(localizedUrl('fr', '/writing')).toBe(`${site.origin}/fr/writing`)
    expect(localizedUrl('de', '/writing')).toBe(`${site.origin}/de/writing`)
  })

  it('never produces a bare origin with no path', () => {
    expect(localizedUrl('en')).toBe(`${site.origin}/`)
  })
})

describe(localizedAlternates, () => {
  it('points the canonical at the current locale, not the default', () => {
    expect(localizedAlternates('fr', '/writing').canonical).toBe(`${site.origin}/fr/writing`)
  })

  it('lists every language plus x-default', () => {
    const { languages } = localizedAlternates('en', '/writing')
    expect(Object.keys(languages).toSorted()).toStrictEqual(['de', 'en', 'fr', 'x-default'])
    expect(languages['x-default']).toBe(`${site.origin}/writing`)
  })

  it('omits languages a page has not been translated into', () => {
    const { languages } = localizedAlternates('en', '/writing', ['en', 'fr'])
    expect(Object.keys(languages).toSorted()).toStrictEqual(['en', 'fr', 'x-default'])
  })
})
