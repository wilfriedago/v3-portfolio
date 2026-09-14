/**
 * The only module that touches `document.modelContext`.
 *
 * WebMCP is an origin trial: it exists in some Chrome builds, behind a flag in
 * others, and nowhere else. Keeping the whole surface behind one function means
 * the site's behaviour in a browser without it is a single early return rather
 * than a condition repeated at every call site, and that when the API changes —
 * which it will, it is not a settled standard — there is one file to change.
 *
 * Nothing here is required for the site to work. The pages, the form and the
 * content are complete without it; this adds a second way to ask, for the
 * agents that can.
 */

/** Whether this browser can be given tools at all. */
export function supportsWebMcp(): boolean {
  return typeof document !== 'undefined' && document.modelContext !== undefined
}

/**
 * Registers a set of tools and returns the function that removes them.
 *
 * Registration is per document, so a tool registered by a page that has since
 * been navigated away from would keep answering for a form that is no longer
 * mounted. The `AbortSignal` is the API's own way to say that, and it maps
 * exactly onto a React effect's cleanup.
 *
 * Failures are swallowed on purpose: a tool that cannot register is a missing
 * capability, not a broken page, and an unhandled rejection in the console is
 * the only thing the visitor would ever see of it.
 */
export function registerTools(tools: readonly WebMCP.ModelContextTool[]): () => void {
  const context = typeof document === 'undefined' ? undefined : document.modelContext
  if (!context) {
    return () => {}
  }

  const controller = new AbortController()

  for (const tool of tools) {
    void Promise.resolve(context.registerTool(tool, { signal: controller.signal })).catch(() => {
      /* An unavailable tool is not a page error. */
    })
  }

  return () => controller.abort()
}

/**
 * Serialises a tool's answer.
 *
 * Chrome's guidance puts a soft ceiling near 1.5K characters on what one tool
 * should return, which is the real constraint behind every "and a URL to read
 * the rest" in the tool definitions: an answer is a summary plus where to go
 * for the full text, never the full text. This is the last line of defence if a
 * summary grows anyway — better a truncated answer with a pointer than one
 * silently dropped by the agent for being oversized.
 */
export const MAX_TOOL_OUTPUT = 1500

export function toolResult(value: unknown, more?: string): string {
  const body = typeof value === 'string' ? value : JSON.stringify(value, undefined, 1)

  if (body.length <= MAX_TOOL_OUTPUT) {
    return body
  }

  const pointer = more ? `\n\n[truncated — full version: ${more}]` : '\n\n[truncated]'
  return body.slice(0, MAX_TOOL_OUTPUT - pointer.length) + pointer
}
