import { profile } from '~/config/profile'
import { resumeUrl, site } from '~/config/site'
import { routing } from '~/i18n/routing'
import { getNoteEntries, getWorkEntries } from '~/lib/content'
import { noteIndexEntry, renderNoteAsMarkdown, renderWorkAsMarkdown } from '~/lib/markdown/content'
import { blocks, document, facts, heading, link, quote } from '~/lib/markdown/document'
import { renderLlmsTxt } from '~/lib/markdown/llms'
import {
  renderAboutAsMarkdown,
  renderContactAsMarkdown,
  renderNotesIndexAsMarkdown,
  renderNowAsMarkdown,
  renderResumeAsMarkdown,
  renderWorksIndexAsMarkdown
} from '~/lib/markdown/pages'
import { STATIC_MARKDOWN_PATHS, hasMarkdown, resolveMarkdownRequest } from '~/lib/markdown/paths'
import { markdownUrl } from '~/lib/seo'

import en from '../../../messages/en.json'

/** A stand-in for next-intl's translator, reading the real English catalogue. */
const translator =
  (namespace: keyof typeof en) =>
  (key: string): string => {
    const value = (en[namespace] as Record<string, unknown>)[key]
    return typeof value === 'string' ? value : `«${key}»`
  }

const englishWork = getWorkEntries('en')
const englishNotes = getNoteEntries('en')

/** Markup that has no business in a document meant to be read as text. */
const HTML_TAG = /<\/?(?:div|span|nav|footer|header|script|style|a|button)\b/i

describe('markdown document builders', () => {
  it('drops empty blocks rather than leaving holes between sections', () => {
    expect(blocks('one', '', undefined, false, 'two')).toBe('one\n\ntwo')
  })

  it('collapses hard-wrapped prose onto one line in a summary', () => {
    expect(quote('a summary\nwrapped over\nthree lines')).toBe('> a summary wrapped over three lines')
  })

  it('omits a fact whose value is absent, so no label dangles', () => {
    expect(
      facts([
        ['Kind', 'personal'],
        ['Status', undefined],
        ['Year', '']
      ])
    ).toBe('- **Kind:** personal')
  })

  it('escapes brackets in a link label, which content titles do contain', () => {
    expect(link('A [draft] title', 'https://example.com')).toBe(String.raw`[A \[draft\] title](https://example.com)`)
  })

  it('ends a document with exactly one newline and no blank-line runs', () => {
    const result = document(heading(1, 'Title'), '', 'body\n\n\n\nmore  ')
    expect(result).toBe('# Title\n\nbody\n\nmore\n')
  })
})

describe('content representations', () => {
  it.each(englishWork.map((entry) => [entry.slug, entry] as const))(
    'renders %s from its own source',
    (_slug, entry) => {
      const markdown = renderWorkAsMarkdown(entry, 'en')

      // The H1 is the entry's title, not a section heading lifted from the body.
      expect(markdown.split('\n')[0]).toBe(`# ${entry.title}`)
      expect(markdown).toContain(`> ${entry.description.replaceAll(/\s+/g, ' ').trim()}`)
      expect(markdown).toContain(`**Kind:** ${entry.kind}`)
      // The body is the file's own prose rather than a summary of it.
      expect(markdown).toContain(entry.raw.trim().split('\n')[0] ?? '')
      expect(markdown).not.toMatch(HTML_TAG)
    }
  )

  it('carries a note’s reading time and tags, and its body verbatim', () => {
    const note = englishNotes[0]
    expect(note).toBeDefined()
    const markdown = renderNoteAsMarkdown(note!, 'en')

    expect(markdown).toContain(`# ${note!.title}`)
    expect(markdown).toContain('**Reading time:**')
    expect(markdown).toContain(note!.raw.trim().split('\n')[0] ?? '')
  })

  it('omits a fact the entry does not have rather than inventing one', () => {
    const withoutTech = englishWork.find((entry) => entry.tech.length === 0)
    expect(withoutTech).toBeDefined()

    expect(renderWorkAsMarkdown(withoutTech!, 'en')).not.toContain('**Tech:**')
  })

  it('links index entries at their Markdown, so the next hop is content', () => {
    const note = englishNotes[0]!
    expect(noteIndexEntry(note, 'en')).toContain(`(${markdownUrl('en', note.permalink)})`)
  })

  it('serves a translation from its own file, not the English one', () => {
    const french = getWorkEntries('fr').find((entry) => entry.slug === 'opencbs-core-banking')
    const english = englishWork.find((entry) => entry.slug === 'opencbs-core-banking')
    expect(french).toBeDefined()

    const markdown = renderWorkAsMarkdown(french!, 'fr')
    expect(markdown).toContain(french!.title)
    expect(markdown).toContain('https://wilfriedago.me/fr/works/opencbs-core-banking')
    expect(markdown).not.toContain(english!.raw.trim().split('\n')[0] ?? '')
  })
})

describe('page representations', () => {
  it('states the person, the stack and the resume on /about', () => {
    const markdown = renderAboutAsMarkdown('en', { about: translator('about'), hero: translator('hero') })

    expect(markdown.startsWith(`# ${site.name}`)).toBe(true)
    expect(markdown).toContain(`**Role:** ${site.role}`)
    expect(markdown).toContain(site.stack.join(', '))
    expect(markdown).toContain(`${site.origin}${resumeUrl('en')}`)
    expect(markdown).toContain(en.about.body1)
    expect(markdown).not.toMatch(HTML_TAG)
  })

  it('lists every role and degree on /resume, newest first', () => {
    const markdown = renderResumeAsMarkdown('en', 'Present')

    for (const record of profile.employment) {
      expect(markdown).toContain(`### ${record.role} — ${record.organization.name}`)
    }
    for (const record of profile.education) {
      expect(markdown).toContain(record.credential)
    }
    // A role with no end date is current, and must not be given a false one.
    expect(markdown).toContain('Present')
    expect(markdown).toContain(`${site.origin}${resumeUrl('en')}`)
  })

  it('points /resume at the case study for each role that has one', () => {
    const markdown = renderResumeAsMarkdown('en', 'Present')

    for (const record of profile.employment.filter((r) => r.caseStudySlug)) {
      expect(markdown).toContain(markdownUrl('en', `/works/${record.caseStudySlug}`))
    }
  })

  it('says plainly on /contact that the form sends nothing itself', () => {
    const markdown = renderContactAsMarkdown('en', translator('contact'))

    expect(markdown).toContain(site.email)
    expect(markdown).toMatch(/does not send/i)
  })

  it('groups the work index by kind and links each entry', () => {
    const markdown = renderWorksIndexAsMarkdown('en', englishWork, translator('work'))

    expect(markdown).toContain(`**Entries:** ${englishWork.length}`)
    for (const entry of englishWork) {
      expect(markdown).toContain(markdownUrl('en', entry.permalink))
    }
  })

  it('reports /now with the date it was generated for', () => {
    const markdown = renderNowAsMarkdown('en', translator('now'), 'September 2026 · Cotonou, Benin')

    expect(markdown).toContain('**As of:** September 2026 · Cotonou, Benin')
    expect(markdown).toContain(en.now.buildingBody)
  })

  it('lists every note in the notes index', () => {
    const markdown = renderNotesIndexAsMarkdown('en', englishNotes, translator('notes'))

    for (const note of englishNotes) {
      expect(markdown).toContain(markdownUrl('en', note.permalink))
    }
  })
})

describe('markdown routing', () => {
  it('reads an unprefixed path as the default locale', () => {
    expect(resolveMarkdownRequest(['about'])).toEqual({ locale: 'en', path: '/about' })
    expect(resolveMarkdownRequest(['works', 'opencbs-core-banking'])).toEqual({
      locale: 'en',
      path: '/works/opencbs-core-banking'
    })
  })

  it('peels a locale prefix off a translated path', () => {
    expect(resolveMarkdownRequest(['fr', 'about'])).toEqual({ locale: 'fr', path: '/about' })
    expect(resolveMarkdownRequest(['de', 'works', 'passmi-ticketing'])).toEqual({
      locale: 'de',
      path: '/works/passmi-ticketing'
    })
  })

  it('refuses the default locale under a prefix, which would be a second URL', () => {
    expect(resolveMarkdownRequest(['en', 'about'])).toBeUndefined()
  })

  it('refuses a bare locale, which names no document', () => {
    expect(resolveMarkdownRequest(['fr'])).toBeUndefined()
    expect(resolveMarkdownRequest([])).toBeUndefined()
  })

  it('advertises a representation only where one exists', () => {
    expect(hasMarkdown('en', '/about')).toBe(true)
    expect(hasMarkdown('en', '/works/opencbs-core-banking')).toBe(true)
    // Placeholder copy, deliberately left out of the agent-readable layer.
    expect(hasMarkdown('en', '/uses')).toBe(false)
    expect(hasMarkdown('en', '/works/not-a-project')).toBe(false)
    expect(hasMarkdown('en', '')).toBe(false)
  })

  it('claims a translated entry only in the languages it was written in', () => {
    for (const locale of routing.locales) {
      for (const entry of getWorkEntries(locale)) {
        expect(hasMarkdown(locale, entry.permalink)).toBe(true)
      }
    }
  })
})

describe('/llms.txt', () => {
  const llms = renderLlmsTxt()
  const lines = llms.split('\n')

  it('opens with an H1 and a blockquote summary, as the format requires', () => {
    expect(lines[0]).toBe(`# ${site.name}`)
    expect(lines.find((line) => line.startsWith('> '))).toBeDefined()
  })

  it('has exactly one H1', () => {
    expect(lines.filter((line) => line.startsWith('# '))).toHaveLength(1)
  })

  it('organises the links under H2 sections', () => {
    const sections = lines.filter((line) => line.startsWith('## ')).map((line) => line.slice(3))
    expect(sections).toEqual(['Identity', 'Work', 'Writing', 'Contact', 'Optional'])
  })

  it('links every published entry, so nothing is unreachable from the index', () => {
    for (const entry of [...getWorkEntries('en'), ...getNoteEntries('en')]) {
      expect(llms).toContain(markdownUrl('en', entry.permalink))
    }
  })

  it('points at the resume in both of its forms', () => {
    expect(llms).toContain(`${site.origin}${resumeUrl('en')}`)
    expect(llms).toContain(markdownUrl('en', '/resume'))
  })

  it('uses absolute URLs throughout, since a reader may have no base', () => {
    const hrefs = [...llms.matchAll(/\]\(([^)]+)\)/g)].map((match) => match[1]!)
    expect(hrefs.length).toBeGreaterThan(5)
    for (const href of hrefs) {
      expect(href.startsWith('https://') || href.startsWith('mailto:')).toBe(true)
    }
  })

  it('links only paths that have a representation', () => {
    const markdownLinks = [...llms.matchAll(/\]\((https:\/\/[^)]+\.md)\)/g)].map((match) => match[1]!)
    expect(markdownLinks.length).toBeGreaterThan(0)

    const unresolved = markdownLinks.filter(
      (href) =>
        !hasMarkdown(
          'en',
          href
            .replace(site.origin, '')
            .replace(/\.md$/, '')
            .replace(/^\/(?:fr|de)/, '')
        )
    )

    expect(unresolved).toEqual([])
  })

  it('stays an index rather than becoming an export of the site', () => {
    // Every case study is longer than this on its own.
    expect(llms.length).toBeLessThan(6000)
    for (const entry of getWorkEntries('en')) {
      expect(llms).not.toContain(entry.raw.trim().split('\n')[0] ?? '')
    }
  })

  it('has a renderer for every path it advertises', () => {
    expect(STATIC_MARKDOWN_PATHS).toContain('/about')
    expect(STATIC_MARKDOWN_PATHS).toContain('/resume')
    expect(STATIC_MARKDOWN_PATHS).not.toContain('/uses')
  })
})
