/**
 * Every piece of information about the site's owner lives here.
 *
 * Components, route metadata, the sitemap, the RSS feed and the Open Graph
 * images all read from this module, so changing a name, a handle or the domain
 * is a one-line edit rather than a search across the tree.
 *
 * TODO(wilfried): the placeholders below still need your real values.
 */

export interface SocialLink {
  label: string
  href: string
  handle?: string
}

export const site = {
  description:
    'Software engineer. Placeholder description — one or two sentences on what you build and what you care about.',
  email: 'wilfried.ago@bftgroup.co',
  locale: 'en',
  location: 'Paris',
  name: 'Wilfried Ago',
  /** No trailing slash — canonical URLs and the sitemap concatenate onto this. */
  origin: process.env.NEXT_PUBLIC_SITE_ORIGIN ?? 'https://example.com',
  role: 'Software Engineer',
  title: 'Wilfried Ago | Software Engineer'
} as const

/**
 * One resume per language, built from the Typst sources in `public/resume/` by
 * `pnpm resume:build`. Keyed by locale so a French reader is never handed the
 * English CV.
 */
export const resumeUrls = {
  de: '/pdfs/RESUME_WILFRIED_AGO_DE.pdf',
  en: '/pdfs/RESUME_WILFRIED_AGO.pdf',
  fr: '/pdfs/RESUME_WILFRIED_AGO_FR.pdf'
} as const

export function resumeUrl(locale: string): string {
  return resumeUrls[locale as keyof typeof resumeUrls] ?? resumeUrls.en
}

export const socials: SocialLink[] = [
  { handle: '@wilfriedago', href: 'https://github.com/wilfriedago', label: 'GitHub' },
  { handle: 'in/wilfriedago', href: 'https://www.linkedin.com/in/wilfriedago/', label: 'LinkedIn' },
  { handle: site.email, href: `mailto:${site.email}`, label: 'Email' }
]

/**
 * The month shown on /now. Derived from the build date rather than hand-edited,
 * so it can never claim to be fresher than the last deploy.
 */
export const NOW_DATE = `${new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })} · ${site.location}`
