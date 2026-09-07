import { type CollectionName } from '~/lib/content'

/**
 * The name that pairs a card title with the heading it opens.
 *
 * A view transition name is global, so both halves of a morph have to agree on
 * one string, and no two elements on a page may share it. Pages compute it —
 * they are what know the collection and the slug — and pass it to the card or
 * the header, which stays unaware of the convention.
 *
 * Slugs are kebab-case, so the result is a valid CSS custom identifier.
 */
export function titleTransitionName(collection: CollectionName, slug: string): string {
  return `${collection}-title-${slug}`
}
