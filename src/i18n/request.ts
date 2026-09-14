import { locale as localeParam } from 'next/root-params'

import { hasLocale } from 'next-intl'
import { getRequestConfig } from 'next-intl/server'

import { routing } from './routing'

/**
 * Resolves the locale and messages for every server render.
 *
 * `locale` is only set when a caller passes one explicitly, the way
 * `getTranslations({locale})` does. Otherwise it comes from the `[locale]` root
 * param, which Next resolves without making the render dynamic — that is what
 * replaced the deprecated `requestLocale` and the `setRequestLocale` call each
 * page used to make.
 *
 * An unknown value falls back to the default locale rather than 404ing:
 * `[locale]` doubles as a catch-all for unmatched paths, and the proxy has
 * already redirected genuine locale mismatches by this point.
 */
export default getRequestConfig(async ({ locale }) => {
  const requested = locale ?? (await localeParam())
  const resolved = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale

  return {
    locale: resolved,
    messages: (await import(`../../messages/${resolved}.json`)).default
  }
})
