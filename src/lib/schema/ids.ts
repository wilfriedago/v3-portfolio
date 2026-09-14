import { type IdReference } from 'schema-dts'

import { site } from '~/config/site'
import { type Locale } from '~/i18n/routing'
import { localizedUrl } from '~/lib/seo'

/**
 * Every entity the site describes is identified by a URL the site owns, plus a
 * fragment naming which entity at that URL is meant. Two rules keep the graph
 * coherent across pages and across languages:
 *
 * - Entities that exist once for the whole site — the site itself, its owner,
 *   the organisations he has worked for — hang off the bare origin. They are
 *   the same entity on the German project page as on the English home page, so
 *   they must not pick up a locale prefix.
 * - Entities that belong to one page — the page itself, the article or project
 *   it is about — hang off that page's canonical URL, which already carries the
 *   locale. A translation is a different document at a different URL, and the
 *   `hreflang` alternates are what tie the translations together.
 *
 * Nothing here reads a clock or a counter: the same entity yields the same
 * `@id` on every render and every deploy.
 */

/** The site as a work, distinct from any one page of it. */
export const WEBSITE_ID = `${site.origin}/#website`

/** The site's owner. The one entity everything else points back at. */
export const PERSON_ID = `${site.origin}/#person`

/** The owner's current profession, as the About page states it. */
export const OCCUPATION_ID = `${site.origin}/#occupation`

export function organizationId(id: string): string {
  return `${site.origin}/#organization/${id}`
}

/*
 * The id helpers below build on `localizedUrl` rather than `canonicalUrl`: an
 * `@id` is an identifier, not a link, and keeping the root's slash lines the
 * page ids up with `#website` and `#person`. The `url` properties, which are
 * links and must match what the `<link rel="canonical">` says, use
 * `canonicalUrl` instead.
 */

/** The `WebPage` for a route, in one language. */
export function pageId(locale: Locale, path = ''): string {
  return `${localizedUrl(locale, path)}#page`
}

/** A named entity belonging to a route — its article, its project, its trail. */
export function entityId(locale: Locale, path: string, fragment: string): string {
  return `${localizedUrl(locale, path)}#${fragment}`
}

/**
 * A node that is guaranteed to be addressable.
 *
 * schema-dts makes `@id` optional on every type, which is right for the
 * vocabulary and wrong for this site: a node another node points at must have
 * one. Builders return this so that reading `node['@id']` is a string rather
 * than something to check at every call site.
 */
export type Identified<T> = T & { '@id': string }

/**
 * A pointer to an entity defined elsewhere in the graph.
 *
 * Referencing rather than repeating is what makes the graph a graph: the
 * `Person` is written out once per page and mentioned by `@id` everywhere else.
 */
export function ref(id: string): IdReference {
  return { '@id': id }
}
