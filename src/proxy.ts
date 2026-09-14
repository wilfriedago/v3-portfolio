import createMiddleware from 'next-intl/middleware'

import { routing } from './i18n/routing'

/**
 * Negotiates the locale for every page request. Next 16 calls this file
 * `proxy.ts` (it was `middleware.ts` before).
 */
export default createMiddleware(routing)

export const config = {
  /*
   * Everything except API routes, Next internals, and files with an extension
   * (which covers /robots.txt, /sitemap.xml and static assets).
   *
   * Three route families are listed explicitly because they have no extension
   * and are not pages.
   *
   * `feed` would otherwise be locale-redirected to /en/feed and every
   * subscriber would get a 307.
   *
   * `spotify` covers the now-playing endpoint the page polls — a redirect there
   * would cost every poll an extra round trip — and the two setup routes, whose
   * redirect URI Spotify matches as a literal string and would not recognise
   * with a locale segment in it.
   *
   * The generated metadata images — `opengraph-image-<hash>`, and
   * `twitter-image-<hash>` if one is ever added — are addressed by their
   * prefixed path in the `og:image` tag, so under `as-needed` the proxy would
   * redirect the very URL it just published and leave every crawler one hop
   * from the picture. They can appear at any depth, hence the leading `.*`.
   */
  matcher: '/((?!api|_next|_vercel|feed|spotify|.*opengraph-image|.*twitter-image|.*\\..*).*)'
}
