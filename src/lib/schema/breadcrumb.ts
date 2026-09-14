import { type BreadcrumbListLeaf, type ListItemLeaf } from 'schema-dts'

import { type Locale } from '~/i18n/routing'
import { type Identified, entityId } from '~/lib/schema/ids'
import { canonicalUrl } from '~/lib/seo'

export interface BreadcrumbItem {
  name: string
  /** Route-relative and unprefixed; the locale is applied when the URL is built. */
  path: string
}

/**
 * The trail a detail page already shows: the section link above its title, and
 * the same section in the primary nav. Listing pages get none — "Home › Notes"
 * describes no hierarchy a reader could not see in the nav itself.
 *
 * The last crumb carries no `item`. It is the page being read, and pointing it
 * at itself adds nothing.
 */
export function createBreadcrumbSchema(
  locale: Locale,
  items: readonly BreadcrumbItem[]
): Identified<BreadcrumbListLeaf> {
  const last = items.at(-1)

  return {
    '@type': 'BreadcrumbList',
    '@id': entityId(locale, last?.path ?? '', 'breadcrumb'),
    itemListElement: items.map((item, index): ListItemLeaf => {
      const position = index + 1
      return index === items.length - 1
        ? { '@type': 'ListItem', name: item.name, position }
        : { '@type': 'ListItem', item: canonicalUrl(locale, item.path), name: item.name, position }
    })
  }
}
