import { type WebSiteLeaf } from 'schema-dts'

import { site } from '~/config/site'
import { routing } from '~/i18n/routing'
import { PERSON_ID, WEBSITE_ID, ref } from '~/lib/schema/ids'

/**
 * The site as a work, published by the person it is about.
 *
 * No `SearchAction`: the site has no search, and advertising one it cannot
 * perform would be a claim the visible page contradicts.
 */
export function createWebSiteSchema(): WebSiteLeaf {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    author: ref(PERSON_ID),
    copyrightHolder: ref(PERSON_ID),
    description: site.description,
    inLanguage: [...routing.locales],
    name: site.name,
    publisher: ref(PERSON_ID),
    url: `${site.origin}/`
  }
}
