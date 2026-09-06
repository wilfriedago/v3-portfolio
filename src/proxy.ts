import createMiddleware from 'next-intl/middleware'

import { routing } from './i18n/routing'

/**
 * Negotiates the locale for every page request. Next 16 calls this file
 * `proxy.ts` (it was `middleware.ts` before).
 */
export default createMiddleware(routing)

export const config = {
  // Everything except API routes, Next internals, and files with an extension
  // (which covers /feed.xml, /robots.txt, /sitemap.xml and static assets).
  matcher: '/((?!api|_next|_vercel|.*\\..*).*)'
}
