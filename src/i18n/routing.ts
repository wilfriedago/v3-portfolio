import { defineRouting } from 'next-intl/routing'

/**
 * The site is published in three languages. English is the default and is
 * served without a prefix (`/writing`), the others are prefixed (`/fr/writing`),
 * which keeps existing English URLs stable and avoids a redirect on the most
 * common path.
 */
export const routing = defineRouting({
  defaultLocale: 'en',
  localePrefix: 'as-needed',
  locales: ['en', 'fr', 'de']
})

export type Locale = (typeof routing.locales)[number]

/** Used for `hreflang` and for the language switcher's labels. */
export const localeNames: Record<Locale, string> = {
  de: 'Deutsch',
  en: 'English',
  fr: 'Français'
}

/** BCP 47 tags for `<html lang>` and Open Graph. */
export const localeTags: Record<Locale, string> = {
  de: 'de_DE',
  en: 'en_US',
  fr: 'fr_FR'
}
