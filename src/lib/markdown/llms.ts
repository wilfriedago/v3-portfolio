import { profile } from '~/config/profile'
import { resumeUrl, site } from '~/config/site'
import { routing } from '~/i18n/routing'
import { getNoteEntries, getWorkEntries } from '~/lib/content'
import { blocks, bullets, document, heading, link, quote } from '~/lib/markdown/document'
import { markdownUrl } from '~/lib/seo'

/**
 * `/llms.txt` — the site's orientation document.
 *
 * An index, not an export. Its job is to let a reader arriving cold decide
 * where to go next in one read, so every line here is a pointer and the content
 * itself stays in the `.md` representations the pointers lead to. Dumping the
 * portfolio into this file would defeat the one thing it is for.
 *
 * Written for the default locale only. `llms.txt` is a single well-known file
 * at the origin, so it cannot be negotiated per language the way the pages are;
 * the note below tells a reader that wants another language how to ask, which
 * is a sentence rather than a second mechanism.
 *
 * One file, at the root. Per-section indexes (`/works/llms.txt`) are what a
 * site reaches for when one section is large enough to be worth entering
 * directly; with a few entries in each, they would be three files to maintain
 * saying what this one already says. `renderLlmsTxt` takes the section list as
 * data, so splitting it later is a change of caller, not a rewrite.
 */

const { defaultLocale } = routing

/** `3 notes`, `1 note` — the index lines read as sentences, so they must agree. */
function count(n: number, singular: string, plural: string): string {
  return `${n} ${n === 1 ? singular : plural}`
}

/** `- [Title](url): details`, the link format the llms.txt spec specifies. */
function entry(label: string, href: string, details?: string): string {
  const line = link(label, href)
  return details ? `${line}: ${details.replaceAll(/\s+/g, ' ').trim()}` : line
}

export function renderLlmsTxt(): string {
  const locale = defaultLocale
  const works = getWorkEntries(locale)
  const notes = getNoteEntries(locale)
  const md = (path: string) => markdownUrl(locale, path)

  const caseStudies = works.filter((work) => work.kind === 'case-study')
  const projects = works.filter((work) => work.kind !== 'case-study')

  return document(
    heading(1, site.name),
    quote(`${site.role} in ${site.location}. ${site.description}`),

    `This is the personal portfolio of ${site.name} — professional background, case studies of shipped work, open-source projects, and occasional written notes. Every page linked below is the Markdown representation of a page on the site; drop the \`.md\` for the HTML version. Pages are also published in French and German under \`/fr\` and \`/de\` (for example \`${markdownUrl('fr', '/about')}\`), and each HTML page links its own Markdown with \`rel="alternate"\`.`,

    blocks(
      heading(2, 'Identity'),
      bullets([
        entry('About', md('/about'), 'Who he is, the daily stack, and where to find him elsewhere'),
        entry('Experience', md('/resume'), 'Employment history, education and skills, as structured text'),
        entry('Resume (PDF)', `${site.origin}${resumeUrl(locale)}`, 'The canonical downloadable resume'),
        entry('Subject areas', md('/about'), profile.knowsAbout.slice(0, 7).join(', '))
      ])
    ),

    blocks(
      heading(2, 'Work'),
      bullets([
        entry(
          'All work',
          md('/works'),
          `Index of ${count(works.length, 'entry', 'entries')}: case studies, personal projects and upstream contributions`
        ),
        ...caseStudies.map((work) => entry(work.title, md(work.permalink), work.description)),
        ...projects.map((work) => entry(work.title, md(work.permalink), work.description))
      ])
    ),

    blocks(
      heading(2, 'Writing'),
      bullets([
        entry('All notes', md('/notes'), `Index of ${count(notes.length, 'written note', 'written notes')}`),
        ...notes.map((note) => entry(note.title, md(note.permalink), note.excerpt)),
        entry('RSS feed', `${site.origin}/feed.xml`, 'Notes as RSS 2.0')
      ])
    ),

    blocks(
      heading(2, 'Contact'),
      bullets([
        entry('Contact', md('/contact'), 'How to get in touch, and what the form on the page does'),
        entry('Email', `mailto:${site.email}`, 'Reaches him directly')
      ])
    ),

    blocks(
      heading(2, 'Optional'),
      bullets([
        entry('Now', md('/now'), 'What he is working on, learning and reading at the moment'),
        entry('Sitemap', `${site.origin}/sitemap.xml`, 'Every page, in every language')
      ])
    )
  )
}
