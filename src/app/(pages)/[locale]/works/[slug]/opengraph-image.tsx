import { notFound } from 'next/navigation'

import { type Locale } from '~/i18n/routing'
import { getWork, yearOf } from '~/lib/content'
import { OG_CONTENT_TYPE, OG_SIZE, ogCard } from '~/lib/og'

export const alt = 'Work'
export const contentType = OG_CONTENT_TYPE
export const size = OG_SIZE

export default async function Image({ params }: { params: Promise<{ locale: Locale; slug: string }> }) {
  const { locale, slug } = await params
  const entry = getWork(locale, slug)

  if (!entry) {
    notFound()
  }

  /*
   * A case study's eyebrow already names the company and the role. Anything
   * else has no eyebrow, so the card falls back to the year it is filed under.
   */
  return ogCard({
    description: entry.description,
    eyebrow: entry.eyebrow ?? String(yearOf(entry)),
    title: entry.title
  })
}
