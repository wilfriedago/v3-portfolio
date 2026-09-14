import { buildNoteFeed } from '~/lib/feed'

/**
 * RSS 2.0 for the notes collection. A route handler rather than a build
 * script, so the feed is always in step with the content the site is serving.
 */
export function GET(): Response {
  return new Response(buildNoteFeed().rss2(), {
    headers: {
      'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
      'Content-Type': 'application/rss+xml; charset=utf-8'
    }
  })
}
