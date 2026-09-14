import { type Locale, routing } from '~/i18n/routing'
import { hasMarkdown } from '~/lib/markdown/paths'
import { localizedAlternates, markdownUrl } from '~/lib/seo'

/**
 * What a page advertises about itself: its canonical URL, its translations, and
 * the Markdown representation of it if one exists.
 *
 * llms.txt v2 asks for two relations, and they answer different questions. A
 * `rel="alternate"` of type `text/markdown` says "the same document, without
 * the markup" — per page, and only where that document really exists.
 * `rel="describedby"` points at the `/llms.txt` covering this page, which is
 * how a reader that arrived on one deep link finds the rest of the site; it is
 * the same file everywhere, so the layout emits it once for all pages.
 *
 * This wraps `localizedAlternates` rather than living inside it because
 * answering "is there Markdown for this" means reading the content layer, and
 * the SEO module is used by things that have no business importing it.
 */
export function pageAlternates(locale: Locale, path = '', availableLocales: readonly string[] = routing.locales) {
  return {
    ...localizedAlternates(locale, path, availableLocales),
    ...(hasMarkdown(locale, path) && { types: { 'text/markdown': markdownUrl(locale, path) } })
  }
}
