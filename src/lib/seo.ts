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
