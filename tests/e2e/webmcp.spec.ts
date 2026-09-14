import { expect, test } from '@playwright/test'

/**
 * The agent surface, in a real browser.
 *
 * The unit tests check the tool definitions and the form's behaviour under
 * jsdom. What they cannot check is the part that only exists once a browser has
 * run the page: that the effect fires, that the dynamic import resolves, that
 * registration reaches `document.modelContext` at all, and — the one that would
 * be silently wrong everywhere else — that writing values into the real inputs
 * actually moves React's state rather than leaving the form looking filled and
 * submitting empty.
 *
 * `document.modelContext` is stubbed before the page loads. WebMCP ships behind
 * a flag, so the alternative is a suite that only runs on one build of one
 * browser; the stub records what the site offers, which is the half of the
 * contract the site is responsible for.
 */

interface RecordedTool {
  name: string
  title?: string
  description: string
  inputSchema?: unknown
  annotations?: { readOnlyHint?: boolean; consequentialHint?: boolean; untrustedContentHint?: boolean }
}

declare global {
  interface Window {
    __tools: RecordedTool[]
    __call: (name: string, input?: Record<string, unknown>) => Promise<string>
  }
}

/** Installs a recording model context, as a WebMCP-capable browser would. */
const stubModelContext = `
  const registry = new Map()
  window.__tools = []
  Object.defineProperty(document, 'modelContext', {
    configurable: true,
    value: {
      registerTool(tool, options) {
        if (options?.signal?.aborted) return Promise.resolve()
        registry.set(tool.name, tool)
        window.__tools.push({
          name: tool.name,
          title: tool.title,
          description: tool.description,
          inputSchema: tool.inputSchema,
          annotations: tool.annotations
        })
        options?.signal?.addEventListener('abort', () => {
          registry.delete(tool.name)
          window.__tools = window.__tools.filter((t) => t.name !== tool.name)
        })
        return Promise.resolve()
      },
      getTools: () => Promise.resolve([...registry.values()]),
      addEventListener() {},
      removeEventListener() {}
    }
  })
  window.__call = async (name, input = {}) => {
    const tool = registry.get(name)
    if (!tool) throw new Error('no tool named ' + name)
    return String(await tool.execute(input, { signal: new AbortController().signal }))
  }
`

const READ_ONLY = ['get_experience', 'get_profile', 'get_project', 'get_projects', 'get_resume']

test.describe('WebMCP tools', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(stubModelContext)
  })

  test('registers the read-only tools on an ordinary page', async ({ page }) => {
    await page.goto('/about')
    await expect.poll(() => page.evaluate(() => window.__tools.length)).toBeGreaterThan(0)

    const names = await page.evaluate(() => window.__tools.map((tool) => tool.name).sort())
    expect(names).toEqual(READ_ONLY)
  })

  test('annotates the read-only tools as safe and non-consequential', async ({ page }) => {
    await page.goto('/about')
    await expect.poll(() => page.evaluate(() => window.__tools.length)).toBe(READ_ONLY.length)

    const annotations = await page.evaluate(() =>
      window.__tools.map((tool) => ({ ...tool.annotations, name: tool.name }))
    )
    for (const entry of annotations) {
      expect(entry.readOnlyHint, entry.name).toBe(true)
      expect(entry.consequentialHint, entry.name).toBe(false)
    }
  })

  test('answers get_profile with the person the page is about', async ({ page }) => {
    await page.goto('/about')
    await expect.poll(() => page.evaluate(() => window.__tools.length)).toBeGreaterThan(0)

    const profile = JSON.parse(await page.evaluate(() => window.__call('get_profile'))) as Record<string, unknown>
    expect(profile.name).toBe('Wilfried Ago')
    expect(profile.role).toBe('Distributed Systems Engineer')
  })

  test('answers get_project by slug and points at the Markdown', async ({ page }) => {
    await page.goto('/works')
    await expect.poll(() => page.evaluate(() => window.__tools.length)).toBeGreaterThan(0)

    const project = JSON.parse(
      await page.evaluate(() => window.__call('get_project', { slug: 'opencbs-core-banking' }))
    ) as Record<string, string>

    expect(project.slug).toBe('opencbs-core-banking')
    expect(project.markdown).toBe('https://wilfriedago.me/works/opencbs-core-banking.md')
  })

  test('rejects an unknown slug rather than inventing a project', async ({ page }) => {
    await page.goto('/works')
    await expect.poll(() => page.evaluate(() => window.__tools.length)).toBeGreaterThan(0)

    const answer = JSON.parse(await page.evaluate(() => window.__call('get_project', { slug: '../../etc/passwd' })))
    expect(answer.error).toBeTruthy()
    expect(answer.available).toContain('opencbs-core-banking')
  })

  test('offers the contact tool only where the form is', async ({ page }) => {
    await page.goto('/about')
    await expect.poll(() => page.evaluate(() => window.__tools.length)).toBeGreaterThan(0)
    expect(await page.evaluate(() => window.__tools.map((t) => t.name))).not.toContain('prepare_contact_message')

    await page.goto('/contact')
    await expect
      .poll(() => page.evaluate(() => window.__tools.map((tool) => tool.name)))
      .toContain('prepare_contact_message')
  })

  test('marks the contact tool consequential, and says it does not send', async ({ page }) => {
    await page.goto('/contact')
    await expect.poll(() => page.evaluate(() => window.__tools.map((t) => t.name))).toContain('prepare_contact_message')

    const tool = await page.evaluate(() => window.__tools.find((t) => t.name === 'prepare_contact_message'))
    expect(tool?.annotations?.consequentialHint).toBe(true)
    expect(tool?.annotations?.readOnlyHint).toBe(false)
    expect(tool?.description).toMatch(/not send/i)
  })

  test('fills the real form and stops at the human review step', async ({ page }) => {
    await page.goto('/contact')
    await expect.poll(() => page.evaluate(() => window.__tools.map((t) => t.name))).toContain('prepare_contact_message')

    const result = await page.evaluate(() =>
      window.__call('prepare_contact_message', {
        email: 'ada@example.com',
        message: 'I read the OpenCBS case study and would like to talk.',
        name: 'Ada Lovelace',
        subject: 'Core banking'
      })
    )

    // The page moved to review, and the message is the one that was passed in.
    await expect(page.getByText('Core banking')).toBeVisible()
    await expect(page.getByText(/Ada Lovelace · ada@example\.com/)).toBeVisible()

    // Nothing was sent: the only way out is still the visitor's own mail client.
    const handoff = page.getByRole('link', { name: 'Open my mail app' })
    await expect(handoff).toBeVisible()
    await expect(handoff).toHaveAttribute('href', /^mailto:/)
    expect(result).toMatch(/nothing has been sent/i)
  })

  test('is stopped by the form’s own validation, and shows the error', async ({ page }) => {
    await page.goto('/contact')
    await expect.poll(() => page.evaluate(() => window.__tools.map((t) => t.name))).toContain('prepare_contact_message')

    const result = await page.evaluate(() =>
      window.__call('prepare_contact_message', {
        email: 'not-an-address',
        message: 'Hello',
        name: 'Ada',
        subject: 'Hi'
      })
    )

    expect(result).toMatch(/rejected/i)
    // The visitor sees why, rather than the failure being known only to the agent.
    await expect(page.getByText('This does not look like an email address.')).toBeVisible()
    await expect(page.getByRole('link', { name: 'Open my mail app' })).toHaveCount(0)
  })

  test('does nothing at all in a browser without WebMCP', async ({ browser }) => {
    // A fresh context, with no stub installed: the progressive-enhancement case.
    const context = await browser.newContext()
    const page = await context.newPage()
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))

    await page.goto('/contact')
    await expect(page.getByRole('button', { name: 'Compose the message' })).toBeVisible()

    // Addressed by role, since "Email" also names the link in the footer.
    await page.getByRole('textbox', { name: 'Your name' }).fill('Ada Lovelace')
    await page.getByRole('textbox', { name: 'Your email' }).fill('ada@example.com')
    await page.getByRole('textbox', { name: 'Subject' }).fill('Still works')
    await page.getByRole('textbox', { name: 'Message' }).fill('The form works with no agent anywhere.')
    await page.getByRole('button', { name: 'Compose the message' }).click()

    await expect(page.getByRole('link', { name: 'Open my mail app' })).toBeVisible()
    expect(errors).toEqual([])
    await context.close()
  })
})
