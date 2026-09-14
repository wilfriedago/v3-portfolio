import { type Graph, type ItemListLeaf, type ListItemLeaf } from 'schema-dts'

import { resumeUrl, site } from '~/config/site'
import { type Locale } from '~/i18n/routing'
import { type Note, type Work } from '~/lib/content'
import { createArticleSchema, createCaseStudySchema } from '~/lib/schema/article'
import { type BreadcrumbItem, createBreadcrumbSchema } from '~/lib/schema/breadcrumb'
import { createGraph } from '~/lib/schema/graph'
import { type Identified, PERSON_ID, entityId } from '~/lib/schema/ids'
import { createProjectSchema } from '~/lib/schema/project'
import {
  createCollectionPageSchema,
  createContactPageSchema,
  createPageSchema,
  createProfilePageSchema
} from '~/lib/schema/webpage'
import { canonicalUrl } from '~/lib/seo'

/**
 * Page graphs.
 *
 * Each builder answers one question — what is this page, and what is it about —
 * and returns a finished `@graph`: the site-wide entities, plus this page's
 * own, joined by `@id`. Pages call one of these and render the result; none of
 * them writes JSON-LD by hand, so a new note or project is described the moment
 * it exists.
 */

interface PageCopy {
  name: string
  description?: string
}

interface ListedItem {
  name: string
  path: string
}

/** The trail a detail page shows: the site, the section it belongs to, itself. */
function trail(section: ListedItem, entry: { title: string; permalink: string }): BreadcrumbItem[] {
  return [
    { name: site.name, path: '' },
    { name: section.name, path: section.path },
    { name: entry.title, path: entry.permalink }
  ]
}

function createItemListSchema(locale: Locale, path: string, items: readonly ListedItem[]): Identified<ItemListLeaf> {
  return {
    '@type': 'ItemList',
    '@id': entityId(locale, path, 'list'),
    itemListElement: items.map((item, index): ListItemLeaf => ({
      '@type': 'ListItem',
      item: canonicalUrl(locale, item.path),
      name: item.name,
      position: index + 1
    })),
    numberOfItems: items.length
  }
}

/**
 * The home page. It introduces the person and samples the rest of the site, so
 * it is `about` him without being the page dedicated to him — that is `/about`.
 */
export function createHomeGraph(locale: Locale, copy: PageCopy): Graph {
  return createGraph(createPageSchema({ about: [PERSON_ID], locale, path: '', ...copy }))
}

/**
 * `/about`: the one page whose subject is the person himself.
 *
 * It carries the resume as a `significantLink`, which is where a consumer
 * looking for the CV finds it. The URL is the locale's own PDF, the same one
 * the page links and `/llms.txt` names.
 */
export function createProfileGraph(locale: Locale, copy: PageCopy): Graph {
  return createGraph(
    createProfilePageSchema({
      locale,
      mainEntity: PERSON_ID,
      path: '/about',
      significantLink: [`${site.origin}${resumeUrl(locale)}`],
      ...copy
    })
  )
}

/** `/now` and `/uses`: pages that describe the person without being a profile. */
export function createSimplePageGraph(locale: Locale, path: string, copy: PageCopy): Graph {
  return createGraph(createPageSchema({ about: [PERSON_ID], locale, path, ...copy }))
}

export function createContactGraph(locale: Locale, copy: PageCopy): Graph {
  return createGraph(createContactPageSchema({ about: [PERSON_ID], locale, path: '/contact', ...copy }))
}

/**
 * An index. The list is the point of the page, so it is the page's
 * `mainEntity`, and its members are the same URLs the cards link to.
 */
export function createListingGraph(locale: Locale, path: string, copy: PageCopy, items: readonly ListedItem[]): Graph {
  const list = createItemListSchema(locale, path, items)

  return createGraph(createCollectionPageSchema({ locale, mainEntity: list['@id'], path, ...copy }), list)
}

export function createNoteGraph(locale: Locale, entry: Note, section: ListedItem): Graph {
  const breadcrumb = createBreadcrumbSchema(locale, trail(section, entry))
  const article = createArticleSchema(entry, locale)

  return createGraph(
    createPageSchema({
      breadcrumb: breadcrumb['@id'],
      description: entry.excerpt,
      locale,
      mainEntity: article['@id'],
      name: entry.title,
      path: entry.permalink
    }),
    article,
    breadcrumb
  )
}

/**
 * One work entry, typed by what it is.
 *
 * Case studies and projects share a route now, so they share a graph builder;
 * `kind` decides whether the page is primarily about a piece of writing or
 * about a body of code, and the entity type follows from that rather than from
 * which directory the file used to sit in.
 */
export function createWorkGraph(locale: Locale, entry: Work, section: ListedItem): Graph {
  const breadcrumb = createBreadcrumbSchema(locale, trail(section, entry))

  if (entry.kind === 'case-study') {
    const article = createCaseStudySchema(entry, locale)
    return createGraph(
      createPageSchema({
        breadcrumb: breadcrumb['@id'],
        description: entry.description,
        locale,
        mainEntity: article['@id'],
        name: entry.title,
        path: entry.permalink
      }),
      article,
      breadcrumb
    )
  }

  const project = createProjectSchema(entry, locale)
  return createGraph(
    createPageSchema({
      about: [project['@id']],
      breadcrumb: breadcrumb['@id'],
      description: entry.description,
      locale,
      mainEntity: project['@id'],
      name: entry.title,
      path: entry.permalink
    }),
    project,
    breadcrumb
  )
}

export { createArticleSchema, createCaseStudySchema } from '~/lib/schema/article'
export { type BreadcrumbItem, createBreadcrumbSchema } from '~/lib/schema/breadcrumb'
export { createGraph, createSiteGraph, toJsonLd } from '~/lib/schema/graph'
export * from '~/lib/schema/ids'
export { createPersonSchema, withDemonstratedSkills } from '~/lib/schema/person'
export { createProjectSchema } from '~/lib/schema/project'
export { createWebSiteSchema } from '~/lib/schema/website'
export {
  type PageDescriptor,
  createCollectionPageSchema,
  createContactPageSchema,
  createPageSchema,
  createProfilePageSchema
} from '~/lib/schema/webpage'
