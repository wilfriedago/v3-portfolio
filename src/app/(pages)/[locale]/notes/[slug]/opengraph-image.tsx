import { notFound } from 'next/navigation'

import { getTranslations } from 'next-intl/server'

import { type Locale } from '~/i18n/routing'
import { getNote } from '~/lib/content'
import { OG_CONTENT_TYPE, OG_SIZE, ogCard } from '~/lib/og'

export const alt = 'Note'
export const contentType = OG_CONTENT_TYPE
export const size = OG_SIZE

export default async function Image({ params }: { params: Promise<{ locale: Locale; slug: string }> }) {
  const { locale, slug } = await params
  const entry = getNote(locale, slug)

  if (!entry) {
    notFound()
  }

  const t = await getTranslations({ locale, namespace: 'notes' })

  return ogCard({ description: entry.excerpt, eyebrow: t('title'), title: entry.title })
}
