import { type EducationRecord, type EmploymentRecord, profile } from '~/config/profile'
import { resumeUrl, site, socials } from '~/config/site'
import { type Locale } from '~/i18n/routing'
import { type Note, type Work } from '~/lib/content'
import { noteIndexEntry, workIndexEntry } from '~/lib/markdown/content'
import { blocks, bullets, document, facts, heading, link, quote } from '~/lib/markdown/document'
import { canonicalUrl, markdownUrl } from '~/lib/seo'

/**
 * Markdown for the pages whose copy lives in the message catalogues rather than
 * in MDX files.
 *
 * These read the same `messages/<locale>.json` strings the React pages render,
 * so a corrected sentence reaches both at once. The renderers take a translator
 * instead of calling `getTranslations` themselves, which keeps them pure
 * functions of their inputs and testable without a next-intl request scope.
 */

/** Just enough of next-intl's translator to look a message up. */
export type Translate = (key: string) => string

/** `2024-08` → `August 2024`, in the reader's language. */
function month(value: string, locale: Locale): string {
  const [year, index] = value.split('-')
  const date = new Date(Number(year), Number(index ?? '1') - 1, 1)
  return date.toLocaleDateString(locale, { month: 'long', year: 'numeric' })
}

function period(record: { startDate: string; endDate?: string }, locale: Locale, present: string): string {
  return `${month(record.startDate, locale)} — ${record.endDate ? month(record.endDate, locale) : present}`
}

/**
 * The person, as the About page states him.
 *
 * `hero.description` is the same sentence the page leads with and the same one
 * `site.description` carries into every `<meta>` tag and into the `Person` in
 * the graph — one claim about who this is, in three serialisations.
 */
export function renderAboutAsMarkdown(locale: Locale, t: { about: Translate; hero: Translate }): string {
  return document(
    heading(1, site.name),
    quote(t.hero('description')),
    facts([
      ['Role', site.role],
      ['Location', site.location],
      ['Stack', site.stack.join(', ')],
      ['Email', site.email],
      ['Resume', `${site.origin}${resumeUrl(locale)}`],
      [
        'Profiles',
        socials
          .filter((s) => !s.href.startsWith('mailto:'))
          .map((s) => `${s.label} (${s.href})`)
          .join(', ')
      ],
      ['URL', canonicalUrl(locale, '/about')]
    ]),
    t.about('body1'),
    t.about('body2'),
    `${t.about('body3Before')} ${t.about('body3Link')} ${t.about('body3After')}`.replaceAll(/\s+/g, ' ').trim(),
    heading(2, 'Elsewhere'),
    bullets([
      ...socials.map((s) => link(s.label, s.href)),
      link('Resume (PDF)', `${site.origin}${resumeUrl(locale)}`),
      link('Experience and education', markdownUrl(locale, '/resume'))
    ])
  )
}

/**
 * `/now`, which is the page most likely to be stale and the one where saying
 * so matters most — hence the date, carried over from what the page displays.
 */
export function renderNowAsMarkdown(locale: Locale, now: Translate, date: string): string {
  const sections: readonly (readonly [string, string])[] = [
    [now('building'), now('buildingBody')],
    [now('learning'), now('learningBody')],
    [now('reading'), now('readingBody')],
    [now('outsideWork'), now('outsideBody')]
  ]

  return document(
    heading(1, now('title')),
    quote(`${now('introBefore')} ${now('introLink')} ${now('introAfter')}`),
    facts([
      ['As of', date],
      ['URL', canonicalUrl(locale, '/now')]
    ]),
    ...sections.map(([label, body]) => blocks(heading(2, label), body))
  )
}

/**
 * Experience and education, from the profile model.
 *
 * This is the structured half of the resume — the half that exists as data
 * rather than only inside a PDF — so it can be served as text without anyone
 * transcribing the PDF or the PDF drifting from it. It does not replace the
 * download: the last row points at the canonical artefact, which stays the
 * thing a human is handed.
 */
export function renderResumeAsMarkdown(locale: Locale, present: string): string {
  const employment = (record: EmploymentRecord): string =>
    blocks(
      heading(3, `${record.role} — ${record.organization.name}`),
      facts([
        ['Period', period(record, locale, present)],
        [
          'Location',
          record.organization.address &&
            `${record.organization.address.locality}, ${record.organization.address.country}`
        ],
        ['Organisation', record.organization.url],
        ['Case study', record.caseStudySlug && markdownUrl(locale, `/works/${record.caseStudySlug}`)]
      ])
    )

  const education = (record: EducationRecord): string =>
    blocks(
      heading(3, record.credential),
      facts([
        ['Institution', record.organization.name],
        ['Period', period(record, locale, present)],
        ['Website', record.organization.url]
      ])
    )

  return document(
    heading(1, `${profile.name} — Experience`),
    quote(profile.description),
    facts([
      ['Full name', profile.alternateName],
      ['Role', profile.jobTitle],
      ['Location', `${profile.address.locality}, ${profile.address.country}`],
      ['Email', profile.email],
      ['Resume (PDF)', `${site.origin}${resumeUrl(locale)}`],
      /*
       * There is no `/resume` page, so this document has no canonical HTML
       * counterpart to name — `/about` is where a reader would land instead,
       * and the PDF above is the artefact this is the structured form of.
       */
      ['Profile page', canonicalUrl(locale, '/about')]
    ]),
    heading(2, 'Experience'),
    ...profile.employment.map(employment),
    heading(2, 'Education'),
    ...profile.education.map(education),
    heading(2, 'Skills'),
    blocks(`**Daily stack:** ${profile.skills.join(', ')}`, `**Subject areas:** ${profile.knowsAbout.join(', ')}`),
    heading(2, 'Profiles'),
    bullets(socials.map((s) => link(s.label, s.href)))
  )
}

/** How to reach him, and what the form on `/contact` actually does. */
export function renderContactAsMarkdown(locale: Locale, contact: Translate): string {
  return document(
    heading(1, contact('title')),
    quote(contact('description')),
    facts([
      ['Email', site.email],
      ['URL', canonicalUrl(locale, '/contact')]
    ]),
    contact('intro'),
    /*
     * Stated plainly because it is the one thing about this page that is not
     * obvious and that an agent would otherwise get wrong: the form sends
     * nothing. It composes a message for the visitor's own mail client, and a
     * human presses send. The WebMCP tool on the page works the same way.
     */
    blocks(
      heading(2, 'How the form works'),
      'The contact form does not send mail itself. It validates what you enter, then composes a message and hands it to your own mail client to send, so nothing leaves the browser until you send it. Writing directly to the address above reaches the same inbox.'
    ),
    blocks(heading(2, 'Elsewhere'), bullets(socials.map((s) => link(s.label, s.href))))
  )
}

/** The work index, grouped the way the page's own filter groups it. */
export function renderWorksIndexAsMarkdown(locale: Locale, entries: readonly Work[], work: Translate): string {
  const group = (label: string, kind: Work['kind']) => {
    const matching = entries.filter((entry) => entry.kind === kind)
    return (
      matching.length > 0 && blocks(heading(2, label), bullets(matching.map((entry) => workIndexEntry(entry, locale))))
    )
  }

  return document(
    heading(1, work('title')),
    quote(work('description')),
    facts([
      ['Entries', String(entries.length)],
      ['URL', canonicalUrl(locale, '/works')]
    ]),
    work('intro'),
    group(work('caseStudies'), 'case-study'),
    group(work('personal'), 'personal'),
    group(work('contribution'), 'contribution')
  )
}

export function renderNotesIndexAsMarkdown(locale: Locale, entries: readonly Note[], notes: Translate): string {
  return document(
    heading(1, notes('title')),
    quote(notes('description')),
    facts([
      ['Entries', String(entries.length)],
      ['Feed', `${site.origin}/feed.xml`],
      ['URL', canonicalUrl(locale, '/notes')]
    ]),
    notes('intro'),
    entries.length > 0
      ? blocks(heading(2, notes('all')), bullets(entries.map((entry) => noteIndexEntry(entry, locale))))
      : notes('empty')
  )
}
