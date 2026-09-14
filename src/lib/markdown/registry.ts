import { getTranslations } from 'next-intl/server'

import { NOW_DATE } from '~/config/site'
import { type Locale } from '~/i18n/routing'
import { getNote, getNoteEntries, getWork, getWorkEntries } from '~/lib/content'
import { renderNoteAsMarkdown, renderWorkAsMarkdown } from '~/lib/markdown/content'
import {
  renderAboutAsMarkdown,
  renderContactAsMarkdown,
  renderNotesIndexAsMarkdown,
  renderNowAsMarkdown,
  renderResumeAsMarkdown,
  renderWorksIndexAsMarkdown
} from '~/lib/markdown/pages'
import { type StaticMarkdownPath, slugIn } from '~/lib/markdown/paths'

/**
 * How each path's Markdown is built.
 *
 * `paths.ts` declares which paths have a representation and this module says
 * what each one is, typed against that list: a path added to
 * `STATIC_MARKDOWN_PATHS` without a renderer here does not compile, and a
 * renderer for a path nobody advertises does not either. That is the whole
 * reason the two are separate files — the route handler, the `/llms.txt` index
 * and the `rel="alternate"` links are then reading one list rather than three.
 */

/** Label for a role or a programme that has not ended. */
const PRESENT = 'Present'

type Renderer = (locale: Locale) => Promise<string>

const STATIC_DOCUMENTS: Record<StaticMarkdownPath, Renderer> = {
  '/about': async (locale) =>
    renderAboutAsMarkdown(locale, {
      about: await getTranslations({ locale, namespace: 'about' }),
      hero: await getTranslations({ locale, namespace: 'hero' })
    }),
  '/contact': async (locale) =>
    renderContactAsMarkdown(locale, await getTranslations({ locale, namespace: 'contact' })),
  '/notes': async (locale) =>
    renderNotesIndexAsMarkdown(locale, getNoteEntries(locale), await getTranslations({ locale, namespace: 'notes' })),
  '/now': async (locale) => renderNowAsMarkdown(locale, await getTranslations({ locale, namespace: 'now' }), NOW_DATE),
  '/resume': (locale) => Promise.resolve(renderResumeAsMarkdown(locale, PRESENT)),
  '/works': async (locale) =>
    renderWorksIndexAsMarkdown(locale, getWorkEntries(locale), await getTranslations({ locale, namespace: 'work' }))
}

/**
 * The Markdown for a path, or `undefined` if it has none — which the route
 * handler turns into a 404 rather than an empty document.
 */
export async function renderMarkdown(locale: Locale, path: string): Promise<string | undefined> {
  const staticDocument = STATIC_DOCUMENTS[path as StaticMarkdownPath]
  if (staticDocument) {
    return staticDocument(locale)
  }

  const work = slugIn(path, 'works')
  if (work !== undefined) {
    const entry = getWork(locale, work)
    return entry && renderWorkAsMarkdown(entry, locale)
  }

  const note = slugIn(path, 'notes')
  if (note !== undefined) {
    const entry = getNote(locale, note)
    return entry && renderNoteAsMarkdown(entry, locale)
  }

  return undefined
}
