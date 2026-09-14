import { type Locale, routing } from '~/i18n/routing'
import { getNote, getWork } from '~/lib/content'

/**
 * Which paths have a Markdown representation.
 *
 * Split from the renderers so that asking the question costs nothing: the
 * metadata of every page asks it on every render, and `registry.ts` reaches for
 * next-intl's request scope, which only a route handler has. Nothing here
 * imports anything a React page cannot.
 *
 * `/uses` is deliberately absent. Its entries are still the scaffolding the
 * template shipped with ("Your editor of choice…"), and publishing placeholder
 * copy as a machine-readable statement of fact is worse than publishing
 * nothing. It joins the list when it describes a real desk.
 *
 * The home page is absent too: `/llms.txt` is the orientation document for the
 * site as a whole, which is the job a home-page representation would have done.
 */
export const STATIC_MARKDOWN_PATHS = ['/about', '/contact', '/notes', '/now', '/resume', '/works'] as const

export type StaticMarkdownPath = (typeof STATIC_MARKDOWN_PATHS)[number]

/** `/works/opencbs-core-banking` → `opencbs-core-banking`. */
const slugIn = (path: string, collection: string): string | undefined =>
  new RegExp(String.raw`^/${collection}/([^/]+)$`).exec(path)?.[1]

/**
 * Whether a page should advertise a Markdown alternate.
 *
 * Asked per locale, because a case study translated into French but not German
 * has a representation at `/fr/works/foo.md` and none at `/de/...`. Advertising
 * one that 404s is the same mistake as an `hreflang` pointing at a missing
 * translation, which the sitemap already takes care to avoid.
 */
export function hasMarkdown(locale: Locale, path: string): boolean {
  if ((STATIC_MARKDOWN_PATHS as readonly string[]).includes(path)) {
    return true
  }

  const work = slugIn(path, 'works')
  if (work !== undefined) {
    return getWork(locale, work) !== undefined
  }

  const note = slugIn(path, 'notes')
  return note === undefined ? false : getNote(locale, note) !== undefined
}

/**
 * The locale a Markdown request is for, and the route-relative path it asks
 * about.
 *
 * The `.md` rewrite runs before the i18n proxy has any say — the proxy skips
 * anything with an extension — so the locale prefix arrives unparsed and is
 * peeled off here. An unprefixed path is the default locale, matching how the
 * site serves its pages.
 */
export function resolveMarkdownRequest(segments: readonly string[]): { locale: Locale; path: string } | undefined {
  const [first, ...rest] = segments
  const prefixed = first !== undefined && (routing.locales as readonly string[]).includes(first)
  const parts = prefixed ? rest : segments

  if (parts.length === 0) {
    return undefined
  }
  /*
   * The default locale is served unprefixed, so `/en/about.md` would be a
   * second URL for a document that already has one. Refused rather than
   * answered, for the same reason `/en/about` is not a page.
   */
  if (prefixed && first === routing.defaultLocale) {
    return undefined
  }

  return { locale: prefixed ? (first as Locale) : routing.defaultLocale, path: `/${parts.join('/')}` }
}

export { slugIn }
