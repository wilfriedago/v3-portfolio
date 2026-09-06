import { defineRouting } from 'next-intl/routing'

/**
 * The site is published in three languages. English is the default and is
 * served without a prefix (`/writing`), the others are prefixed (`/fr/writing`),
 * which keeps existing English URLs stable and avoids a redirect on the most
 * common path.
 */
export const routing = defineRouting({
  locales: ['en', 'fr', 'de'],
  defaultLocale: 'en',
  localePrefix: 'as-needed'
})

export type Locale = (typeof routing.locales)[number]

/** Used for `hreflang` and for the language switcher's labels. */
export const localeNames: Record<Locale, string> = {
  en: 'English',
  fr: 'Français',
  de: 'Deutsch'
}

/** BCP 47 tags for `<html lang>` and Open Graph. */
export const localeTags: Record<Locale, string> = {
  en: 'en_US',
  fr: 'fr_FR',
  de: 'de_DE'
}
