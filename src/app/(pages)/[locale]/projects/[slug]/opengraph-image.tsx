import { notFound } from 'next/navigation'

import { getTranslations } from 'next-intl/server'

import { type Locale } from '~/i18n/routing'
import { getProject } from '~/lib/content'
import { OG_CONTENT_TYPE, OG_SIZE, ogCard } from '~/lib/og'

export const alt = 'Project'
export const contentType = OG_CONTENT_TYPE
export const size = OG_SIZE

export default async function Image({ params }: { params: Promise<{ locale: Locale; slug: string }> }) {
  const { locale, slug } = await params
  const entry = getProject(locale, slug)

  if (!entry) {
    notFound()
  }

  const t = await getTranslations({ locale, namespace: 'projects' })

  return ogCard({ description: entry.description, eyebrow: t(`kind.${entry.kind}`), title: entry.title })
}
