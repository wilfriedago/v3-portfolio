import { getTranslations } from 'next-intl/server'

import { site } from '~/config/site'
import { type Locale } from '~/i18n/routing'
import { OG_CONTENT_TYPE, OG_SIZE, ogCard } from '~/lib/og'

/**
 * The card every page under `[locale]` shares unless it draws its own. The
 * detail routes override it with the entry's own title.
 */

export const alt = `${site.name} — ${site.role}`
export const contentType = OG_CONTENT_TYPE
export const size = OG_SIZE

export default async function Image({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'hero' })

  return ogCard({ description: t('description'), eyebrow: site.location, title: site.name })
}
