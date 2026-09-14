import { resolveMarkdownRequest } from '~/lib/markdown/paths'
import { renderMarkdown } from '~/lib/markdown/registry'

/**
 * Serves the Markdown representation of a page.
 *
 * Reached only by rewrite: `next.config.mjs` maps `/<path>.md` onto
 * `/md/<path>`, because a route segment cannot carry a literal `.md` suffix
 * alongside the dynamic slug it belongs to. The rewrite runs in `beforeFiles`,
 * ahead of the `[locale]` page tree, so `/works/foo.md` reaches this handler
 * rather than being read as a page named `foo.md`.
 *
 * A route handler rather than files generated into `public/`, following the
 * feed: the representation is built from the content the site is serving at
 * that moment, so it cannot go stale between a content change and a redeploy.
 *
 * Cached at the edge the same way the feed is. Rendering is a string
 * concatenation over data already in memory, so the cost is small either way;
 * the header is there so a crawler walking every entry does not become a
 * thundering herd on the origin.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ path?: string[] }> }) {
  const { path: segments } = await params
  const request = resolveMarkdownRequest(segments ?? [])

  if (!request) {
    return new Response('Not found\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' }, status: 404 })
  }

  const body = await renderMarkdown(request.locale, request.path)

  if (body === undefined) {
    return new Response('Not found\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' }, status: 404 })
  }

  return new Response(body, {
    headers: {
      'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
      /*
       * The type llms.txt asks Markdown representations to be served as. An
       * agent that content-negotiates has to be able to tell this from the
       * `text/plain` a misconfigured static host would return.
       */
      'Content-Type': 'text/markdown; charset=utf-8',
      'Content-Language': request.locale
    }
  })
}
