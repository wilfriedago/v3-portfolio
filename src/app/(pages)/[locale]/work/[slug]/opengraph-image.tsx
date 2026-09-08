import { notFound } from 'next/navigation'

import { type Locale } from '~/i18n/routing'
import { getWork } from '~/lib/content'
import { OG_CONTENT_TYPE, OG_SIZE, ogCard } from '~/lib/og'

export const alt = 'Case study'
export const contentType = OG_CONTENT_TYPE
export const size = OG_SIZE

export default async function Image({ params }: { params: Promise<{ locale: Locale; slug: string }> }) {
  const { locale, slug } = await params
  const entry = getWork(locale, slug)

  if (!entry) {
    notFound()
  }

  // The entry's own eyebrow already names the company and the role.
  return ogCard({ description: entry.description, eyebrow: entry.eyebrow, title: entry.title })
}
