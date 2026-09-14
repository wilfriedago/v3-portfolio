import { type MetadataRoute } from 'next'

import { site } from '~/config/site'

/**
 * Everything is crawlable except `/md/`, which is not a place — it is where
 * `next.config.mjs` rewrites `/<page>.md` to, and the handler there answers to
 * both spellings. `/about.md` is the URL the pages advertise and `/llms.txt`
 * links; `/md/about` is the same bytes at an address nothing points at, so it
 * is kept out of the index rather than left to compete with the real one.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    host: site.origin,
    rules: { allow: '/', disallow: '/md/', userAgent: '*' },
    sitemap: `${site.origin}/sitemap.xml`
  }
}
