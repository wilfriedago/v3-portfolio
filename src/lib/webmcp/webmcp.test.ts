import { profile } from '~/config/profile'
import { resumeUrl, site } from '~/config/site'
import { routing } from '~/i18n/routing'
import { getWorkEntries } from '~/lib/content'
import { MAX_TOOL_OUTPUT, registerTools, supportsWebMcp, toolResult } from '~/lib/webmcp/adapter'
import { buildPortfolioSnapshot } from '~/lib/webmcp/snapshot'
import { createReadOnlyTools } from '~/lib/webmcp/tools'

/**
 * The agent-facing surface, tested as a surface.
 *
 * Two things are being checked here and they are not the same. One is that the
 * tools answer correctly. The other is that they cannot answer with anything
 * they should not — which is why several of these tests assert the absence of
 * things rather than the presence of them.
 */

const snapshot = buildPortfolioSnapshot('en')
const tools = createReadOnlyTools(snapshot)
const byName = new Map(tools.map((tool) => [tool.name, tool]))

/** Runs a tool the way the browser would, with no abort signal in play. */
const run = async (name: string, input: Record<string, unknown> = {}): Promise<string> => {
  const tool = byName.get(name)
  expect(byName.has(name)).toBe(true)
  return String(await tool!.execute(input, { signal: new AbortController().signal }))
}

/** Installs a fake `document.modelContext` and records what is registered. */
function stubModelContext() {
  const registered: { tool: WebMCP.ModelContextTool; options?: WebMCP.ModelContextRegisterToolOptions }[] = []
  const context = {
    registerTool: (tool: WebMCP.ModelContextTool, options?: WebMCP.ModelContextRegisterToolOptions) => {
      registered.push({ options, tool })
      return Promise.resolve()
    }
  }
  Object.defineProperty(document, 'modelContext', { configurable: true, value: context, writable: true })
  return { registered }
}

afterEach(() => {
  Reflect.deleteProperty(document, 'modelContext')
})

describe('feature detection', () => {
  it('reports no support when the browser exposes no model context', () => {
    expect(supportsWebMcp()).toBe(false)
  })

  it('reports support once a model context exists', () => {
    stubModelContext()
    expect(supportsWebMcp()).toBe(true)
  })

  it('registers nothing and still returns a cleanup without WebMCP', () => {
    // The progressive-enhancement contract: calling this is always safe.
    expect(() => registerTools(createReadOnlyTools(snapshot))()).not.toThrow()
  })

  it('registers every tool with an abort signal, so they can be withdrawn', () => {
    const { registered } = stubModelContext()

    const unregister = registerTools(tools)

    expect(registered).toHaveLength(tools.length)
    for (const entry of registered) {
      expect(entry.options?.signal).toBeInstanceOf(AbortSignal)
      expect(entry.options?.signal?.aborted).toBe(false)
      // No cross-origin exposure: nothing here is offered to another site.
      expect(entry.options?.exposedTo).toBeUndefined()
    }

    unregister()
    for (const entry of registered) {
      expect(entry.options?.signal?.aborted).toBe(true)
    }
  })

  it('survives a registration that rejects, rather than breaking the page', () => {
    Object.defineProperty(document, 'modelContext', {
      configurable: true,
      value: { registerTool: () => Promise.reject(new Error('unsupported')) },
      writable: true
    })

    expect(() => registerTools(tools)()).not.toThrow()
  })
})

describe('tool definitions', () => {
  it('exposes exactly the read-only tools it means to', () => {
    expect([...byName.keys()].toSorted()).toEqual([
      'get_experience',
      'get_profile',
      'get_project',
      'get_projects',
      'get_resume'
    ])
  })

  it('annotates every read-only tool as safe to call unprompted', () => {
    // Mapped rather than looped, so a failure names the tool in the diff.
    expect(
      tools.map((tool) => ({
        consequential: tool.annotations?.consequentialHint,
        name: tool.name,
        readOnly: tool.annotations?.readOnlyHint
      }))
    ).toEqual(tools.map((tool) => ({ consequential: false, name: tool.name, readOnly: true })))
  })

  it('keeps names and descriptions inside the documented budgets', () => {
    const offenders = tools
      .filter(
        (tool) =>
          tool.name.length > 30 ||
          !/^[a-z][a-z0-9_]*$/.test(tool.name) ||
          tool.description.length > 500 ||
          tool.description.length <= 40 ||
          !tool.title
      )
      .map((tool) => tool.name)

    expect(offenders).toEqual([])
  })

  it('gives the one tool that takes input a valid schema with required fields', () => {
    const schema = byName.get('get_project')?.inputSchema as {
      type: string
      properties: Record<string, { type: string; description: string }>
      required: string[]
    }

    expect(schema.type).toBe('object')
    expect(schema.required).toEqual(['slug'])
    expect(schema.properties.slug?.type).toBe('string')
    expect(schema.properties.slug?.description.length).toBeLessThanOrEqual(150)
  })

  it('takes no input where it needs none, rather than an empty schema', () => {
    for (const name of ['get_profile', 'get_projects', 'get_experience', 'get_resume']) {
      expect(byName.get(name)?.inputSchema).toBeUndefined()
    }
  })
})

describe('tool answers', () => {
  it('describes the person from the profile, not from a second copy of it', async () => {
    const answer = JSON.parse(await run('get_profile')) as Record<string, any>

    expect(answer.name).toBe(profile.name)
    expect(answer.role).toBe(profile.jobTitle)
    expect(answer.email).toBe(profile.email)
    expect(answer.skills).toEqual([...profile.skills])
  })

  it('lists every published project', async () => {
    const answer = JSON.parse(await run('get_projects')) as { slug: string }[]

    expect(answer.map((project) => project.slug).toSorted()).toEqual(
      getWorkEntries('en')
        .map((entry) => entry.slug)
        .toSorted()
    )
  })

  it('returns one project by slug, with where to read the rest', async () => {
    const slug = getWorkEntries('en')[0]!.slug
    const answer = JSON.parse(await run('get_project', { slug })) as Record<string, string>

    expect(answer.slug).toBe(slug)
    expect(answer.markdown).toBe(`${site.origin}/works/${slug}.md`)
    expect(answer.url).toBe(`${site.origin}/works/${slug}`)
  })

  it('rejects an unknown slug and says what is valid instead of guessing', async () => {
    const answer = JSON.parse(await run('get_project', { slug: 'no-such-project' })) as Record<string, unknown>

    expect(answer.error).toMatch(/no project/i)
    expect(answer.available).toEqual(getWorkEntries('en').map((entry) => entry.slug))
  })

  it.each([[''], [undefined], [42], [null], [{ nested: true }], [['a']]])(
    'rejects %p as a slug without throwing',
    async (slug) => {
      const answer = JSON.parse(await run('get_project', { slug })) as Record<string, unknown>
      expect(answer.error).toBeDefined()
    }
  )

  it('reports employment with the dates that distinguish past from current', async () => {
    const answer = JSON.parse(await run('get_experience')) as { experience: Record<string, string>[] }

    expect(answer.experience).toHaveLength(profile.employment.length)
    const current = answer.experience.filter((record) => record.endDate === undefined)
    expect(current).toHaveLength(1)
    expect(current[0]?.organization).toBe(profile.employment[0]?.organization.name)
  })

  it('answers the resume with URLs rather than file contents', async () => {
    const answer = JSON.parse(await run('get_resume')) as Record<string, string>

    // Read from the config rather than spelled out: the file has been renamed
    // once already, and a literal here only records where it used to be.
    expect(answer.pdf).toBe(`${site.origin}${resumeUrl('en')}`)
    expect(answer.markdown).toBe(`${site.origin}/resume.md`)
    expect(answer.pdf).toMatch(/\.pdf$/)
  })

  it('keeps every answer inside the output budget', async () => {
    const slug = getWorkEntries('en')[0]!.slug
    const sizes = await Promise.all(
      tools.map(async (tool) => ({
        name: tool.name,
        over: String(await tool.execute({ slug }, { signal: new AbortController().signal })).length > MAX_TOOL_OUTPUT
      }))
    )

    expect(sizes.filter((entry) => entry.over).map((entry) => entry.name)).toEqual([])
  })

  it('truncates an oversized answer with a pointer rather than dropping it', () => {
    const result = toolResult('x'.repeat(MAX_TOOL_OUTPUT * 2), 'https://example.com/full.md')

    expect(result.length).toBeLessThanOrEqual(MAX_TOOL_OUTPUT)
    expect(result).toContain('https://example.com/full.md')
  })
})

describe('what the tools cannot reach', () => {
  const everything = JSON.stringify(snapshot)

  it('carries nothing but content that is already published', () => {
    for (const secret of [
      'SPOTIFY',
      'CLIENT_SECRET',
      'REFRESH_TOKEN',
      'WAKATIME',
      'GITHUB_TOKEN',
      'process.env',
      'VERCEL',
      'node_modules'
    ]) {
      expect(everything).not.toContain(secret)
    }
  })

  it('leaks no credential from the environment, whatever happens to be set', () => {
    /*
     * Scoped to the variables that carry secrets rather than to every value in
     * the environment: `USER` is `wilfriedago` on the machine this was written
     * on, and that string is legitimately in the published GitHub URL, so a
     * blanket sweep reports the site's own content as a leak.
     */
    const secretish = /key|secret|token|password|credential|session|cookie|auth/i
    const values = Object.entries(process.env)
      .filter(([name, value]) => secretish.test(name) && typeof value === 'string' && value.length > 8)
      .map(([, value]) => value!)

    for (const value of values) {
      expect(everything).not.toContain(value)
    }
  })

  it('exposes no draft or unpublished entry', () => {
    const published = new Set(getWorkEntries('en').map((entry) => entry.slug))
    for (const project of snapshot.projects) {
      expect(published.has(project.slug)).toBe(true)
    }
  })

  it('carries no raw article bodies, only summaries and where to read them', () => {
    for (const entry of getWorkEntries('en')) {
      const opening = entry.raw.trim().split('\n')[0] ?? ''
      expect(everything).not.toContain(opening)
    }
  })

  it('keeps the payload small enough not to matter on every page', () => {
    expect(everything.length).toBeLessThan(6000)
  })

  it('builds the same shape for every locale', () => {
    for (const locale of routing.locales) {
      const localised = buildPortfolioSnapshot(locale)
      expect(Object.keys(localised).toSorted()).toEqual(Object.keys(snapshot).toSorted())
      expect(localised.person.email).toBe(profile.email)
    }
  })
})
