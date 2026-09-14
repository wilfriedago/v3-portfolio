import { type Graph, type Thing } from 'schema-dts'

import { profile } from '~/config/profile'
import {
  createPersonOrganizationSchemas,
  createPersonSchema,
  createOccupationSchema,
  withDemonstratedSkills
} from '~/lib/schema/person'
import { createWebSiteSchema } from '~/lib/schema/website'

/**
 * The entities that are true on every page: the site, its owner, his
 * profession, and the organisations he points at.
 *
 * They are repeated per page rather than hosted on one canonical page, because
 * a crawler resolves `@id` references within the document it is reading. A
 * `worksFor` pointing at an organisation described only on `/about` would
 * dangle everywhere else. The nodes are small, identical between pages, and
 * compress away; the alternative is a graph that only joins up on one route.
 */
export function createSiteGraph(): Thing[] {
  const resolved = withDemonstratedSkills(profile)

  return [
    createWebSiteSchema(),
    createPersonSchema(resolved),
    createOccupationSchema(resolved),
    ...createPersonOrganizationSchemas(resolved)
  ]
}

/**
 * Wraps a page's nodes as one `@graph`.
 *
 * One document, one script, one context — rather than a scattering of
 * independent blobs that happen to describe overlapping things.
 */
export function toJsonLd(nodes: readonly Thing[]): Graph {
  return { '@context': 'https://schema.org', '@graph': nodes }
}

/** The site's entities plus whatever this page adds, as a ready-to-render graph. */
export function createGraph(...nodes: readonly Thing[]): Graph {
  return toJsonLd([...createSiteGraph(), ...nodes])
}
