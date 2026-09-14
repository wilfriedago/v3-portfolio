/**
 * Every piece of information about the site's owner lives here.
 *
 * Components, route metadata, the sitemap, the RSS feed and the Open Graph
 * images all read from this module, so changing a name, a handle or the domain
 * is a one-line edit rather than a search across the tree.
 */

export interface SocialLink {
  label: string
  href: string
  handle?: string
}

export const site = {
  description:
    'Full stack software engineer working on mission-critical information systems backend services, distributed architecture, and the tooling around them.',
  email: 'hi@wilfriedago.me',
  locale: 'en',
  location: 'Cotonou, Benin',
  name: 'Wilfried Ago',
  /** No trailing slash — canonical URLs and the sitemap concatenate onto this. */
  origin: 'https://wilfriedago.me',
  /** The portrait in the hero. Square source, cropped to the frame's 4:5. */
  portrait: '/me.webp',
  role: 'Distributed Systems Engineer',
  /** The languages and frameworks actually in daily use; the resume has the rest. */
  stack: ['Java', 'Kotlin', 'TypeScript', 'Python', 'Spring Boot', 'React'],
  title: 'Wilfried Ago | Distributed Systems Engineer',
  twitterHandle: '@wilfriedago_'
} as const

/**
 * One resume per language, built from the Typst sources in `public/resume/` by
 * `pnpm resume:build`. Keyed by locale so a French reader is never handed the
 * English CV.
 */
export const resumeUrls = {
  en: '/RESUME_WILFRIED_AGO_SENIOR_SOFTWARE_ENGINEER.pdf',
  fr: '/CV_WILFRIED_AGO_INGENIEUR_LOGICIEL_SENIOR.pdf',
  de: '/LEBENSLAUF_WILFRIED_AGO_SENIOR_SOFTWARE_ENGINEER.pdf'
} as const

export function resumeUrl(locale: string): string {
  return resumeUrls[locale as keyof typeof resumeUrls] ?? resumeUrls.en
}

export const socials: SocialLink[] = [
  { handle: '@wilfriedago', href: 'https://github.com/wilfriedago', label: 'GitHub' },
  { handle: 'in/wilfriedago', href: 'https://www.linkedin.com/in/wilfriedago/', label: 'LinkedIn' },
  { handle: '@wilfriedago_', href: 'https://x.com/wilfriedago_', label: 'X' },
  { handle: site.email, href: `mailto:${site.email}`, label: 'Email' }
]

/**
 * The month shown on /now. Derived from the build date rather than hand-edited,
 * so it can never claim to be fresher than the last deploy.
 */
export const NOW_DATE = `${new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })} · ${site.location}`
