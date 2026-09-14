import { type Metadata } from 'next'
import { notFound } from 'next/navigation'

import { getTranslations } from 'next-intl/server'

import { site } from '~/config/site'
import { type Locale } from '~/i18n/routing'

/**
 * Anything under a locale that no other route claims.
 *
 * Without this, `/fr/nonexistent` matched nothing in the tree and fell all the
 * way out to the app-level `not-found.tsx`, which has no locale to read and so
 * answered a French reader in English. Catching it one segment lower keeps the
 * request inside the locale layout: the nav, the footer and the 404 itself
 * arrive in the language the URL asked for.
 *
 * It is the least specific route Next can match, so it only ever runs once
 * every real route has declined — `/works` still reaches the work index, and
 * `/works/foo` still reaches the entry page. Markdown requests never arrive
 * here either: `/works/foo.md` is rewritten to `/md/...` before the page tree
 * is consulted at all.
 */
export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'notFound' })

  return {
    title: `${t('eyebrow')} | ${site.name}`,
    // The status is already 404; this says the same thing to a crawler that
    // reached the body before the status.
    robots: { follow: true, index: false }
  }
}

export default function CatchAllNotFound() {
  notFound()
}
