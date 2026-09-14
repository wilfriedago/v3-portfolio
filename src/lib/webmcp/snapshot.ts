import { profile } from '~/config/profile'
import { resumeUrl, site } from '~/config/site'
import { type Locale } from '~/i18n/routing'
import { getWorkEntries, yearOf } from '~/lib/content'
import { LLMS_TXT_URL, canonicalUrl, markdownUrl } from '~/lib/seo'

/**
 * Everything the WebMCP tools are allowed to know.
 *
 * Built on the server and handed to the client component as a prop, which is
 * what makes the boundary reviewable: the tools cannot reach past this object,
 * so "what could an agent extract from this site" is answered by reading one
 * type rather than by auditing every tool. Nothing is read from the environment
 * and nothing is fetched — every field below is already on a public page, and
 * most of it is already in the JSON-LD that ships in the same HTML.
 *
 * It is also why the tools do not simply import the content layer: doing that
 * would pull all of Velite's output, compiled MDX included, into the browser
 * bundle for a few hundred bytes of actual answer.
 *
 * Summaries are capped. A tool answers with the shape of a thing and the URL of
 * its Markdown, never with the thing itself — that keeps each answer inside the
 * output budget and keeps this payload small enough not to matter.
 */

/** Long enough to be a real answer, short enough that four of them are cheap. */
const SUMMARY_LIMIT = 220

function summarise(text: string): string {
  const collapsed = text.replaceAll(/\s+/g, ' ').trim()
  if (collapsed.length <= SUMMARY_LIMIT) {
    return collapsed
  }
  const cut = collapsed.slice(0, SUMMARY_LIMIT)
  return `${cut.slice(0, cut.lastIndexOf(' ')).trimEnd()}…`
}

export interface SnapshotProject {
  slug: string
  title: string
  kind: string
  year: number
  summary: string
  tech: readonly string[]
  status?: string
  repository?: string
  live?: string
  /** The page a human would read. */
  url: string
  /** The full text, as Markdown. */
  markdown: string
}

export interface SnapshotRole {
  role: string
  organization: string
  organizationUrl?: string
  location?: string
  startDate: string
  endDate?: string
  caseStudy?: string
}

export interface SnapshotStudy {
  credential: string
  institution: string
  startDate: string
  endDate?: string
}

export interface PortfolioSnapshot {
  locale: string
  person: {
    name: string
    fullName: string
    role: string
    location: string
    email: string
    summary: string
    skills: readonly string[]
    subjectAreas: readonly string[]
    profiles: readonly { label: string; url: string }[]
  }
  experience: readonly SnapshotRole[]
  education: readonly SnapshotStudy[]
  projects: readonly SnapshotProject[]
  resume: { pdf: string; markdown: string }
  links: { about: string; works: string; notes: string; contact: string; llmsTxt: string }
}

export function buildPortfolioSnapshot(locale: Locale): PortfolioSnapshot {
  const absolute = (path: string) => `${site.origin}${path}`

  return {
    education: profile.education.map((record) => ({
      credential: record.credential,
      institution: record.organization.name,
      startDate: record.startDate,
      ...(record.endDate && { endDate: record.endDate })
    })),
    experience: profile.employment.map((record) => ({
      organization: record.organization.name,
      role: record.role,
      startDate: record.startDate,
      ...(record.endDate && { endDate: record.endDate }),
      ...(record.organization.url && { organizationUrl: record.organization.url }),
      ...(record.organization.address && {
        location: `${record.organization.address.locality}, ${record.organization.address.country}`
      }),
      ...(record.caseStudySlug && { caseStudy: markdownUrl(locale, `/works/${record.caseStudySlug}`) })
    })),
    links: {
      about: canonicalUrl(locale, '/about'),
      contact: canonicalUrl(locale, '/contact'),
      llmsTxt: LLMS_TXT_URL,
      notes: canonicalUrl(locale, '/notes'),
      works: canonicalUrl(locale, '/works')
    },
    locale,
    person: {
      email: profile.email,
      fullName: profile.alternateName,
      location: `${profile.address.locality}, ${profile.address.country}`,
      name: profile.name,
      profiles: profile.socials
        .filter((social) => !social.href.startsWith('mailto:'))
        .map((social) => ({ label: social.label, url: social.href })),
      role: profile.jobTitle,
      skills: profile.skills,
      subjectAreas: profile.knowsAbout,
      summary: profile.description
    },
    projects: getWorkEntries(locale).map((entry) => ({
      kind: entry.kind,
      markdown: markdownUrl(locale, entry.permalink),
      slug: entry.slug,
      summary: summarise(entry.description),
      tech: entry.tech,
      title: entry.title,
      url: canonicalUrl(locale, entry.permalink),
      year: yearOf(entry),
      ...(entry.status && { status: entry.status }),
      ...((entry.repo ?? entry.link) && { repository: entry.repo ?? entry.link }),
      ...(entry.liveUrl && { live: entry.liveUrl })
    })),
    resume: { markdown: markdownUrl(locale, '/resume'), pdf: absolute(resumeUrl(locale)) }
  }
}
