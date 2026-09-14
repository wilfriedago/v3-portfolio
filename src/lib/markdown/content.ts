import { type Locale } from '~/i18n/routing'
import { type Note, type Work, yearOf } from '~/lib/content'
import { blocks, document, facts, heading, link, quote } from '~/lib/markdown/document'
import { canonicalUrl, markdownUrl } from '~/lib/seo'

/**
 * Markdown for one content entry.
 *
 * The body is `entry.raw` — the same file the page renders through MDX, not a
 * retelling of it. Everything above the body is the metadata the page shows in
 * its header and tag list, said once in a form that needs no CSS to read.
 *
 * What is deliberately absent is the whole reason these routes exist: no nav,
 * no footer, no adjacent-entry links, no reading-progress bar, no filter chips.
 * Something asking for `/works/foo.md` wants the case study, not the chrome.
 *
 * The prose is translated — a French request serves the French file — but the
 * field labels and enum values are not. `kind: case-study` is the same token
 * the content schema and the structured data use, and a reader that has to
 * recognise `Art` or `Beitrag` to understand the field has been given a
 * translation problem in place of a data one. This is the same reason JSON-LD
 * property names are English on every locale of this site.
 */

/** Links an entry offers about itself, each under the name of what it is. */
function entryLinks(entry: Work): readonly (readonly [string, string | undefined])[] {
  const isContribution = entry.kind === 'contribution'

  return [
    [
      isContribution ? 'Pull request' : 'Repository',
      isContribution ? (entry.prUrl ?? entry.link) : (entry.repo ?? entry.link)
    ],
    ['Live', entry.liveUrl],
    ['PyPI', entry.pypiUrl]
  ]
}

export function renderWorkAsMarkdown(entry: Work, locale: Locale): string {
  return document(
    heading(1, entry.title),
    quote(entry.description),
    facts([
      ['Kind', entry.kind],
      // The eyebrow is "<organisation> · <role>"; only a case study carries one.
      ['Context', entry.eyebrow],
      ['Status', entry.status],
      ['Upstream', entry.upstream],
      ['Year', String(yearOf(entry))],
      ['Tech', entry.tech.length > 0 ? entry.tech.join(', ') : undefined],
      ...entryLinks(entry),
      ['URL', canonicalUrl(locale, entry.permalink)]
    ]),
    /*
     * The diagram and the stat are the two things on the page that are not
     * prose and would otherwise vanish. The diagram's nodes carry the sequence,
     * which is the part of it that survives as text at all; its caption is a
     * sentence about that sequence, so it follows rather than labelling it.
     */
    entry.diagram &&
      blocks(`**Flow:** ${entry.diagram.nodes.join(` ${entry.diagram.separator ?? '→'} `)}`, entry.diagram.caption),
    entry.stat && `**${entry.stat.label}:** ${entry.stat.number}`,
    entry.raw
  )
}

export function renderNoteAsMarkdown(entry: Note, locale: Locale): string {
  return document(
    heading(1, entry.title),
    quote(entry.excerpt),
    facts([
      ['Published', entry.date.slice(0, 10)],
      ['Updated', entry.updated?.slice(0, 10)],
      ['Reading time', `${Math.max(1, Math.round(entry.metadata.readingTime))} min`],
      ['Tags', entry.tags.length > 0 ? entry.tags.join(', ') : undefined],
      ['URL', canonicalUrl(locale, entry.permalink)]
    ]),
    entry.raw
  )
}

/**
 * A line in an index: what to read, then why you might.
 *
 * The link points at `.md` rather than at the page. An index exists so a reader
 * can choose what to open next, and every hop from here should land on content
 * rather than on markup it has to strip first.
 */
export function indexEntry(label: string, href: string, summary: string): string {
  return `${link(label, href)} — ${summary.replaceAll(/\s+/g, ' ').trim()}`
}

export const workIndexEntry = (entry: Work, locale: Locale): string =>
  indexEntry(entry.title, markdownUrl(locale, entry.permalink), entry.description)

export const noteIndexEntry = (entry: Note, locale: Locale): string =>
  indexEntry(entry.title, markdownUrl(locale, entry.permalink), entry.excerpt)
