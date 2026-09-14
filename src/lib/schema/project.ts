import { type CreativeWorkLeaf, type SoftwareSourceCodeLeaf } from 'schema-dts'

import { programmingLanguages } from '~/config/profile'
import { type Locale } from '~/i18n/routing'
import { type Work, yearOf } from '~/lib/content'
import { type Identified, PERSON_ID, WEBSITE_ID, entityId, ref } from '~/lib/schema/ids'
import { canonicalUrl } from '~/lib/seo'

const LANGUAGES: ReadonlySet<string> = new Set(programmingLanguages)

/**
 * An entry's `tech` list mixes languages with frameworks and themes, so only the
 * ones the profile declares as languages are promoted; the rest stay keywords.
 */
function languagesIn(tags: readonly string[]): string[] {
  return tags.filter((tag) => LANGUAGES.has(tag))
}

function sharedProperties(entry: Work, locale: Locale) {
  return {
    '@id': entityId(locale, entry.permalink, 'project'),
    author: ref(PERSON_ID),
    // Year precision: a project is filed under the year it was built, and the
    // day inside `date` is only there to sort the collection.
    dateCreated: String(yearOf(entry)),
    description: entry.description,
    inLanguage: locale,
    isPartOf: ref(WEBSITE_ID),
    name: entry.title,
    ...(entry.tech.length > 0 && { keywords: entry.tech })
  }
}

/**
 * A project, typed by what it actually is.
 *
 * The collection holds several kinds of thing and they are not the same entity.
 * An entry marked `personal` is a body of code with a repository behind it, so
 * `SoftwareSourceCode` — the type that can say where the code lives and what it
 * is written in. An entry marked `contribution` is work sent upstream into
 * somebody else's codebase; calling that a `SoftwareApplication` would claim
 * ownership of the application it was contributed to, so it stays the more
 * general `CreativeWork`. A `case-study` never reaches here: it is a piece of
 * writing, and `createCaseStudySchema` types it as an `Article`.
 *
 * `SoftwareApplication` appears only as the `targetProduct` of a project that
 * actually has something running at a URL — the one case where the site can
 * point at an application rather than at source.
 */
export function createProjectSchema(
  entry: Work,
  locale: Locale
): Identified<CreativeWorkLeaf | SoftwareSourceCodeLeaf> {
  const url = canonicalUrl(locale, entry.permalink)

  if (entry.kind === 'contribution') {
    return {
      '@type': 'CreativeWork',
      ...sharedProperties(entry, locale),
      url,
      ...(entry.prUrl && { sameAs: [entry.prUrl] })
    }
  }

  const languages = languagesIn(entry.tech)
  const codeRepository = entry.repo ?? entry.link
  // The repository is already named by `codeRepository`; `sameAs` is for the
  // other places the same project is published.
  const elsewhere = entry.pypiUrl && entry.pypiUrl !== codeRepository ? [entry.pypiUrl] : []

  return {
    '@type': 'SoftwareSourceCode',
    ...sharedProperties(entry, locale),
    codeRepository,
    url,
    ...(languages.length > 0 && { programmingLanguage: languages }),
    ...(elsewhere.length > 0 && { sameAs: elsewhere }),
    ...(entry.liveUrl && {
      targetProduct: {
        '@type': 'SoftwareApplication' as const,
        name: entry.title,
        url: entry.liveUrl
      }
    })
  }
}
