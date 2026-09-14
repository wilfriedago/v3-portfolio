import { site } from '~/config/site'
import { routing } from '~/i18n/routing'
import { type Locale } from '~/i18n/routing'

/** The default locale is served unprefixed; the others carry their prefix. */
export function localizedUrl(locale: string, path = ''): string {
  const prefix = locale === routing.defaultLocale ? '' : `/${locale}`
  const suffix = `${prefix}${path}`
  // The home page in the default locale would otherwise be a bare origin.
  return `${site.origin}${suffix === '' ? '/' : suffix}`
}

/**
 * The absolute URL a page advertises as its own, exactly as Next writes it.
 *
 * `trailingSlash` is off, so Next normalises the site root's canonical and
 * `og:url` from `https://host/` to `https://host`. Structured data has to say
 * the same thing: a `WebPage` whose `url` carries a slash the `<link rel=
 * "canonical">` does not is two URLs for one page, which is the exact ambiguity
 * a canonical exists to remove.
 */
export function canonicalUrl(locale: Locale, path = ''): string {
  const url = localizedUrl(locale, path)
  return url.endsWith('/') ? url.slice(0, -1) : url
}

/**
 * Canonical and `hreflang` alternates for one page.
 *
 * Both are absolute: a relative canonical would be resolved against
 * `metadataBase` and silently lose the locale prefix, pointing every
 * translation at the English URL.
 *
 * `availableLocales` narrows the alternates to the languages a page actually
 * exists in — advertising a translation that 404s is worse than omitting it.
 */
export function localizedAlternates(locale: Locale, path = '', availableLocales: readonly string[] = routing.locales) {
  const languages: Record<string, string> = {}
  for (const candidate of routing.locales) {
    if (availableLocales.includes(candidate)) {
      languages[candidate] = localizedUrl(candidate, path)
    }
  }
  // X-default points at the unprefixed default-locale URL.
  languages['x-default'] = localizedUrl(routing.defaultLocale, path)

  return { canonical: localizedUrl(locale, path), languages }
}

/**
 * The Markdown representation of a page, as `<canonical>.md`.
 *
 * llms.txt v2 allows either `page.md` or `page.html.md`; this site has no
 * extensions on its routes, so the first form is the only one that reads
 * naturally. Built from `canonicalUrl` so a representation can never be
 * advertised at a URL that disagrees with the page's own canonical — the
 * `rel="alternate"` link and the entry in `/llms.txt` are the same string.
 *
 * The home page has no Markdown representation: `/llms.txt` is the orientation
 * document for the site as a whole, which is what a home page would have been.
 */
export function markdownUrl(locale: Locale, path: string): string {
  return `${canonicalUrl(locale, path)}.md`
}

/** Where `rel="describedby"` points, for every page on the site. */
export const LLMS_TXT_URL = `${site.origin}/llms.txt`
