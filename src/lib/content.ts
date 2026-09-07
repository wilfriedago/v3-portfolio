import  { type Locale } from '~/i18n/routing'

// The only module that reaches into Velite's generated output directly. A
// Relative path rather than an alias so bundler resolution can never be
// Ambiguous; everything else imports from here.
import { projects as rawProjects, work as rawWork, writing as rawWriting } from '../../.velite'

export type Writing = (typeof rawWriting)[number]
export type Work = (typeof rawWork)[number]
export type Project = (typeof rawProjects)[number]

/** Drafts are visible in `velite dev` output but never on the site. */
const published = <T extends { draft: boolean }>(entries: T[]): T[] => entries.filter((e) => !e.draft)

/**
 * Sorts by explicit `order` first, then by the given fallback. Entries without
 * an `order` sink below those that have one, so pinning a few items to the top
 * never requires numbering the rest.
 */
function byOrderThen<T extends { order?: number }>(entries: T[], fallback: (a: T, b: T) => number): T[] {
  return entries.toSorted((a, b) => {
    if (a.order !== undefined && b.order !== undefined) {
      return a.order - b.order
    }
    if (a.order !== undefined) {
      return -1
    }
    if (b.order !== undefined) {
      return 1
    }
    return fallback(a, b)
  })
}

const newestFirst = (a: { date: string }, b: { date: string }) =>
    new Date(b.date).valueOf() - new Date(a.date).valueOf(),
  forLocale = <T extends { locale: string }>(entries: T[], locale: Locale): T[] =>
    entries.filter((e) => e.locale === locale)

export function getWritingEntries(locale: Locale): Writing[] {
  return forLocale(published(rawWriting), locale).toSorted(newestFirst)
}

export function getWorkEntries(locale: Locale): Work[] {
  return byOrderThen(forLocale(published(rawWork), locale), newestFirst)
}

export function getProjectEntries(locale: Locale): Project[] {
  return byOrderThen(forLocale(published(rawProjects), locale), (a, b) => b.year - a.year)
}

/** Anything with a live URL is surfaced in the nav dropdown, data-driven. */
export const getLiveProjects = (locale: Locale): Project[] => getProjectEntries(locale).filter((e) => e.liveUrl)

export const getWriting = (locale: Locale, slug: string) => getWritingEntries(locale).find((e) => e.slug === slug)
export const getWork = (locale: Locale, slug: string) => getWorkEntries(locale).find((e) => e.slug === slug)
export const getProject = (locale: Locale, slug: string) => getProjectEntries(locale).find((e) => e.slug === slug)

export type CollectionName = 'writing' | 'work' | 'projects'

/**
 * The identifying fields shared by all three collections. Narrowing to this
 * before combining them keeps TypeScript from widening the union of full entry
 * shapes, which have nothing else in common.
 */
interface Identity {
  locale: string
  slug: string
}

const pick = ({ locale, slug }: Identity): Identity => ({ locale, slug })

function identities(collection: CollectionName): Identity[] {
  if (collection === 'writing') {
    return published(rawWriting).map(pick)
  }
  if (collection === 'work') {
    return published(rawWork).map(pick)
  }
  return published(rawProjects).map(pick)
}

/**
 * The slugs that exist for one language, for a nested `generateStaticParams`.
 *
 * A child segment must return only its own param and is invoked once per parent
 * locale — returning `{ locale, slug }` pairs here would silently generate only
 * the default locale's pages.
 */
export function slugParams(collection: CollectionName, locale: Locale): { slug: string }[] {
  return identities(collection)
    .filter((entry) => entry.locale === locale)
    .map((entry) => ({ slug: entry.slug }))
}

/** The locales a given entry has been translated into, for `hreflang`. */
export function localesFor(collection: CollectionName, slug: string): string[] {
  return identities(collection)
    .filter((entry) => entry.slug === slug)
    .map((entry) => entry.locale)
}

/** Every distinct tag across a collection, alphabetised, for filter bars. */
export function collectTags(entries: { tags: string[] }[]): string[] {
  return [...new Set(entries.flatMap((e) => e.tags))].toSorted((a, b) => a.localeCompare(b))
}

export function collectTech(entries: { tech: string[] }[]): string[] {
  return [...new Set(entries.flatMap((e) => e.tech))].toSorted((a, b) => a.localeCompare(b))
}

export interface Adjacent<T> {
  prev?: T
  next?: T
}

export function getAdjacent<T extends { slug: string }>(entries: T[], slug: string): Adjacent<T> {
  const index = entries.findIndex((e) => e.slug === slug)
  if (index === -1) {
    return {}
  }
  return { next: entries[index + 1], prev: entries[index - 1] }
}

/** Dates render in the reader's language, not always in English. */
export function formatDate(iso: string, locale: Locale): string {
  return new Date(iso).toLocaleDateString(locale, { month: 'short', year: 'numeric' })
}
