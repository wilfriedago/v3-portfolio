import { type CollectionPageLeaf, type ContactPageLeaf, type ProfilePageLeaf, type WebPageLeaf } from 'schema-dts'

import { type Locale } from '~/i18n/routing'
import { WEBSITE_ID, pageId, ref } from '~/lib/schema/ids'
import { canonicalUrl } from '~/lib/seo'

export interface PageDescriptor {
  locale: Locale
  /** Route-relative and unprefixed, as the rest of the SEO layer takes it. */
  path: string
  name: string
  description?: string
  /** `@id` of the entity the page is primarily about. */
  mainEntity?: string
  /** `@id` of the page's `BreadcrumbList`, when it has one. */
  breadcrumb?: string
  /** `@id`s of entities the page discusses without being solely about them. */
  about?: readonly string[]
  /**
   * Absolute URLs of the page's most important outbound links.
   *
   * Used for exactly one thing: pointing `/about` at the resume PDF. Schema.org
   * has no `Person.resume`, and inventing one would put a property in the graph
   * that no consumer understands; `significantLink` is the vocabulary's own way
   * to say "this is the link on this page that matters", which is true of the
   * resume and is what makes the download findable without a human reading the
   * page first.
   */
  significantLink?: readonly string[]
}

/**
 * The properties every page type shares.
 *
 * `url` is the same absolute, locale-aware URL the page advertises as its
 * canonical, so the entity and the `<link rel="canonical">` can never disagree
 * — both are derived from `canonicalUrl`.
 */
function pageProperties(page: PageDescriptor) {
  return {
    '@id': pageId(page.locale, page.path),
    inLanguage: page.locale,
    isPartOf: ref(WEBSITE_ID),
    name: page.name,
    url: canonicalUrl(page.locale, page.path),
    ...(page.description && { description: page.description }),
    ...(page.breadcrumb && { breadcrumb: ref(page.breadcrumb) }),
    ...(page.mainEntity && { mainEntity: ref(page.mainEntity) }),
    ...(page.about && page.about.length > 0 && { about: page.about.map(ref) }),
    ...(page.significantLink && page.significantLink.length > 0 && { significantLink: [...page.significantLink] })
  }
}

export function createPageSchema(page: PageDescriptor): WebPageLeaf {
  return { '@type': 'WebPage', ...pageProperties(page) }
}

/** The page a person is the subject of. This site has exactly one: `/about`. */
export function createProfilePageSchema(page: PageDescriptor): ProfilePageLeaf {
  return { '@type': 'ProfilePage', ...pageProperties(page) }
}

/** An index whose purpose is the list it shows. */
export function createCollectionPageSchema(page: PageDescriptor): CollectionPageLeaf {
  return { '@type': 'CollectionPage', ...pageProperties(page) }
}

export function createContactPageSchema(page: PageDescriptor): ContactPageLeaf {
  return { '@type': 'ContactPage', ...pageProperties(page) }
}
