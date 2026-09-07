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
  /** No trailing slash — canonical URLs and the sitemap concatenate onto this. */
  origin: process.env.NEXT_PUBLIC_SITE_ORIGIN ?? 'https://example.com',
  name: 'Wilfried Ago',
  title: 'Wilfried Ago | Software Engineer',
  role: 'Software Engineer',
  description:
    'Software engineer. Placeholder description — one or two sentences on what you build and what you care about.',
  locale: 'en',
  location: 'Paris',
  email: 'wilfried.ago@bftgroup.co'
} as const

/**
 * One resume per language, built from the Typst sources in `public/resume/` by
 * `pnpm resume:build`. Keyed by locale so a French reader is never handed the
 * English CV.
 */
export const resumeUrls = {
  en: '/pdfs/RESUME_WILFRIED_AGO.pdf',
  fr: '/pdfs/RESUME_WILFRIED_AGO_FR.pdf',
  de: '/pdfs/RESUME_WILFRIED_AGO_DE.pdf'
} as const

export function resumeUrl(locale: string): string {
  return resumeUrls[locale as keyof typeof resumeUrls] ?? resumeUrls.en
}

export const socials: SocialLink[] = [
  { label: 'GitHub', href: 'https://github.com/wilfriedago', handle: '@wilfriedago' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/wilfriedago/', handle: 'in/wilfriedago' },
  { label: 'Email', href: `mailto:${site.email}`, handle: site.email }
]

/**
 * The month shown on /now. Derived from the build date rather than hand-edited,
 * so it can never claim to be fresher than the last deploy.
 */
export const NOW_DATE = `${new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })} · ${site.location}`
