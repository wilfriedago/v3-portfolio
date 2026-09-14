import { type Graph, type Thing } from 'schema-dts'
import { describe, expect, it } from 'vitest'

import { organizations, profile, programmingLanguages } from '~/config/profile'
import { site } from '~/config/site'
import { routing } from '~/i18n/routing'
import { getNoteEntries, getWorkEntries } from '~/lib/content'
import {
  PERSON_ID,
  WEBSITE_ID,
  createBreadcrumbSchema,
  createHomeGraph,
  createListingGraph,
  createNoteGraph,
  createPersonSchema,
  createProfileGraph,
  createSiteGraph,
  createWorkGraph,
  createWebSiteSchema,
  withDemonstratedSkills
} from '~/lib/schema'

/** Everything in a graph, keyed by `@id`, the way a consumer resolves it. */
function nodesById(graph: Graph): Map<string, Record<string, unknown>> {
  const map = new Map<string, Record<string, unknown>>()
  for (const node of graph['@graph']) {
    const record = node as Record<string, unknown>
    if (typeof record['@id'] === 'string') {
      map.set(record['@id'], record)
    }
  }
  return map
}

function nodeOfType(graph: Graph, type: string): Record<string, unknown> | undefined {
  return (graph['@graph'] as readonly Thing[])
    .map((node) => node as Record<string, unknown>)
    .find((node) => node['@type'] === type)
}

/** Every `@id` a graph points at, wherever it appears in the tree. */
function referencedIds(value: unknown, found = new Set<string>()): Set<string> {
  if (Array.isArray(value)) {
    for (const item of value) {
      referencedIds(item, found)
    }
    return found
  }
  if (value !== null && typeof value === 'object') {
    const record = value as Record<string, unknown>
    const keys = Object.keys(record)
    // A lone `@id` is a reference; an `@id` alongside other keys is a definition.
    if (keys.length === 1 && typeof record['@id'] === 'string') {
      found.add(record['@id'])
      return found
    }
    for (const [key, item] of Object.entries(record)) {
      if (key !== '@id') {
        referencedIds(item, found)
      }
    }
  }
  return found
}

/**
 * schema-dts types every property as a wide union — a value, a `Role` wrapper,
 * or an array of either — because the vocabulary permits all three. A test
 * knows which shape the builder under test produced, so it narrows once here
 * and asserts the shape rather than threading guards through every expectation.
 */
function asArray<T>(value: unknown): T[] {
  expect(Array.isArray(value)).toBe(true)
  return value as T[]
}

const locale = routing.defaultLocale
const note = getNoteEntries(locale)[0]!
const entries = getWorkEntries(locale)
const work = entries.find((entry) => entry.kind === 'case-study')!
const project = entries.find((entry) => entry.kind !== 'case-study')!
const section = { name: 'Notes', path: '/notes' }

describe('createPersonSchema', () => {
  const person = createPersonSchema(withDemonstratedSkills(profile))

  it('identifies the owner with the site-wide person id', () => {
    expect(person['@id']).toBe(`${site.origin}/#person`)
    expect(person['@type']).toBe('Person')
  })

  it('carries the identity the site actually shows', () => {
    expect(person.name).toBe(site.name)
    expect(person.jobTitle).toBe(site.role)
    expect(person.image).toBe(`${site.origin}${site.portrait}`)
    expect(person.url).toBe(`${site.origin}/`)
  })

  it('keeps the id stable across calls', () => {
    expect(createPersonSchema(profile)['@id']).toBe(person['@id'])
  })

  it('lists only profile URLs in sameAs, never the mail link', () => {
    const sameAs = asArray<string>(person.sameAs)
    expect(sameAs).toContain('https://github.com/wilfriedago')
    expect(sameAs.every((href) => href.startsWith('https://'))).toBe(true)
  })

  it('describes employment with dates rather than a bare list of employers', () => {
    const roles = asArray<{ startDate: string; roleName: string; endDate?: string }>(person.worksFor)
    expect(roles).toHaveLength(profile.employment.length)
    expect(roles[0]?.startDate).toBe(profile.employment[0]?.startDate)
    // The current role is the one with no end date.
    expect(roles.filter((role) => role.endDate === undefined)).toHaveLength(1)
  })

  it('claims only finished credentials', () => {
    const credentials = asArray<{ name: string }>(person.hasCredential)
    expect(credentials).toHaveLength(profile.education.filter((record) => record.endDate).length)
  })

  it('folds the technologies the case studies name into knowsAbout', () => {
    const knowsAbout = asArray<string>(person.knowsAbout)
    for (const tech of getWorkEntries(locale).flatMap((entry) => entry.tech)) {
      expect(knowsAbout).toContain(tech)
    }
    expect(new Set(knowsAbout).size).toBe(knowsAbout.length)
  })
})

describe('createWebSiteSchema', () => {
  it('names the person as its publisher rather than repeating him', () => {
    const website = createWebSiteSchema()
    expect(website['@id']).toBe(WEBSITE_ID)
    expect(website.publisher).toStrictEqual({ '@id': PERSON_ID })
    expect(website.url).toBe(`${site.origin}/`)
  })
})

describe('createSiteGraph', () => {
  it('defines every entity the person points at', () => {
    const graph = { '@context': 'https://schema.org', '@graph': createSiteGraph() } as Graph
    const defined = nodesById(graph)
    for (const id of referencedIds(graph['@graph'])) {
      expect(defined.has(id)).toBe(true)
    }
  })

  it('types the alma mater as an educational organisation', () => {
    const esgis = nodesById({ '@context': 'https://schema.org', '@graph': createSiteGraph() } as Graph).get(
      `${site.origin}/#organization/${organizations.esgis.id}`
    )
    expect(esgis?.['@type']).toBe('EducationalOrganization')
  })
})

describe('page graphs', () => {
  const graphs: [string, Graph][] = [
    ['home', createHomeGraph(locale, { description: site.description, name: site.title })],
    ['profile', createProfileGraph(locale, { name: 'About' })],
    ['listing', createListingGraph(locale, '/notes', { name: 'Notes' }, [{ name: note.title, path: note.permalink }])],
    ['note', createNoteGraph(locale, note, section)],
    ['case study', createWorkGraph(locale, work, { name: 'Work', path: '/works' })],
    ['project', createWorkGraph(locale, project, { name: 'Work', path: '/works' })]
  ]

  it.each(graphs)('%s declares a context and a graph', (_name, graph) => {
    expect(graph['@context']).toBe('https://schema.org')
    expect(graph['@graph'].length).toBeGreaterThan(0)
  })

  it.each(graphs)('%s serialises to JSON a parser accepts', (_name, graph) => {
    // What ships is the string, not the object: parse it back the way a crawler would.
    const parsed = JSON.parse(JSON.stringify(graph).replaceAll('<', String.raw`\u003c`)) as Graph
    expect(parsed['@context']).toBe('https://schema.org')
    expect(parsed['@graph']).toStrictEqual(graph['@graph'])
  })

  it.each(graphs)('%s resolves every @id it references', (_name, graph) => {
    const defined = nodesById(graph)
    for (const id of referencedIds(graph['@graph'])) {
      expect(defined.has(id)).toBe(true)
    }
  })

  it.each(graphs)('%s gives every node a distinct @id', (_name, graph) => {
    const ids = graph['@graph'].map((node) => (node as Record<string, unknown>)['@id'])
    expect(new Set(ids).size).toBe(ids.length)
  })

  it.each(graphs)('%s carries the site-wide person and website', (_name, graph) => {
    const defined = nodesById(graph)
    expect(defined.get(PERSON_ID)?.['@type']).toBe('Person')
    expect(defined.get(WEBSITE_ID)?.['@type']).toBe('WebSite')
  })

  it('makes the about page the profile of the person', () => {
    const graph = createProfileGraph(locale, { name: 'About' })
    const page = nodeOfType(graph, 'ProfilePage')
    expect(page?.mainEntity).toStrictEqual({ '@id': PERSON_ID })
    expect(page?.['@id']).toBe(`${site.origin}/about#page`)
  })

  it('is the only page typed as a profile', () => {
    expect(nodeOfType(createHomeGraph(locale, { name: site.title }), 'ProfilePage')).toBeUndefined()
    expect(nodeOfType(createNoteGraph(locale, note, section), 'ProfilePage')).toBeUndefined()
  })

  it('attributes a note to the person by reference, not by copy', () => {
    const article = nodeOfType(createNoteGraph(locale, note, section), 'BlogPosting')
    expect(article?.author).toStrictEqual({ '@id': PERSON_ID })
    expect(article?.headline).toBe(note.title)
    // The day the frontmatter states, not the midnight Velite normalises it to.
    expect(article?.datePublished).toBe(note.date.slice(0, 10))
    expect(article?.datePublished).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(article?.['@id']).toBe(`${site.origin}${note.permalink}#article`)
  })

  it('attributes a project to the person by reference, not by copy', () => {
    const graph = createWorkGraph(locale, project, { name: 'Work', path: '/works' })
    const entity = graph['@graph'].find((node) => {
      const type = (node as Record<string, unknown>)['@type']
      return type === 'SoftwareSourceCode' || type === 'CreativeWork'
    }) as Record<string, unknown> | undefined
    expect(entity?.author).toStrictEqual({ '@id': PERSON_ID })
    expect(entity?.['@id']).toBe(`${site.origin}${project.permalink}#project`)
  })

  it('points a case study at the organisation the work was done for', () => {
    const graph = createWorkGraph(locale, work, { name: 'Work', path: '/works' })
    const article = nodeOfType(graph, 'Article')
    expect(article?.about).toStrictEqual({ '@id': `${site.origin}/#organization/${organizations.bftGroup.id}` })
  })

  it.each(graphs)('%s names the same URL the canonical link will', (_name, graph) => {
    const page = graph['@graph'].find((node) => String((node as Record<string, unknown>)['@id']).endsWith('#page')) as
      | Record<string, unknown>
      | undefined
    // Next drops the root's trailing slash from the canonical; the graph must too.
    expect(page?.url).toBeDefined()
    expect(String(page?.url).endsWith('/')).toBe(false)
  })

  it('prefixes page ids with the locale but never entity ids', () => {
    const french = createNoteGraph('fr', note, section)
    const defined = nodesById(french)
    expect(defined.has(PERSON_ID)).toBe(true)
    expect(defined.has(`${site.origin}/fr${note.permalink}#article`)).toBe(true)
  })
})

describe('createBreadcrumbSchema', () => {
  const crumbs = createBreadcrumbSchema(locale, [
    { name: site.name, path: '' },
    { name: 'Notes', path: '/notes' },
    { name: note.title, path: note.permalink }
  ])

  it('numbers the trail from one', () => {
    const items = asArray<{ position: number; name: string }>(crumbs.itemListElement)
    expect(items.map((item) => item.position)).toStrictEqual([1, 2, 3])
  })

  it('leaves the current page without a self-link', () => {
    const items = asArray<{ item?: string }>(crumbs.itemListElement)
    expect(items.at(-1)?.item).toBeUndefined()
    expect(items[1]?.item).toBe(`${site.origin}/notes`)
  })
})

describe('the profile stays in step with the content it describes', () => {
  it.each(profile.employment.filter((record) => record.caseStudySlug))(
    'has a case study for $organization.name in every locale',
    (record) => {
      for (const candidate of routing.locales) {
        const entry = getWorkEntries(candidate).find((item) => item.slug === record.caseStudySlug)
        expect(entry).toBeDefined()
        // The eyebrow is translated prose; only the organisation name is not.
        expect(entry?.eyebrow).toContain(record.organization.name)
      }
    }
  )

  it('splits the site location into the parts the address uses', () => {
    expect(`${profile.address.locality}, ${profile.address.country}`).toBe(site.location)
  })

  it('only calls a declared part of the stack a programming language', () => {
    for (const language of programmingLanguages) {
      expect(site.stack as readonly string[]).toContain(language)
    }
  })

  it('describes the person with the site copy rather than a second description', () => {
    expect(profile.description).toBe(site.description)
    expect(profile.jobTitle).toBe(site.role)
  })
})
