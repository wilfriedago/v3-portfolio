import { type WorkKind } from '~/lib/content'

/**
 * Message-catalogue keys for the kinds.
 *
 * `case-study` reads well in frontmatter but a hyphen is awkward inside a
 * translation key, so the two vocabularies are mapped here rather than one
 * being bent to suit the other.
 */
const KIND_KEYS = {
  'case-study': 'caseStudy',
  contribution: 'contribution',
  personal: 'personal'
} as const satisfies Record<WorkKind, string>

export function kindMessageKey(kind: WorkKind): (typeof KIND_KEYS)[WorkKind] {
  return KIND_KEYS[kind]
}
