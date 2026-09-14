import { renderLlmsTxt } from '~/lib/markdown/llms'

/**
 * `/llms.txt`, generated from the content layer.
 *
 * A route rather than a file in `public/`, so that a new project or note
 * appears in the index the moment it exists. The file this replaces was
 * `public/llm.txt` — the wrong name, and empty besides, so nothing had ever
 * been served from it.
 *
 * `text/plain` is deliberate. The file is Markdown by content, but it is a
 * well-known root file that people open in a browser, and llms.txt itself is
 * served this way; `text/markdown` would prompt a download in some browsers for
 * no gain.
 */
export function GET(): Response {
  return new Response(renderLlmsTxt(), {
    headers: {
      'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
      'Content-Type': 'text/plain; charset=utf-8'
    }
  })
}
