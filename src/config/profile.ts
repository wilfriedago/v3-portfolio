/**
 * The portfolio's own model of its owner.
 *
 * `site.ts` holds what the interface renders — a name, a role line, a portrait.
 * This module holds the facts behind them: which organisations, over which
 * dates, with which credentials. Nothing here is invented for search engines;
 * every record is visible somewhere on the site, either in a case study, on
 * `/now`, or in the resume the nav links to.
 *
 * Deliberately free of Schema.org vocabulary. `src/lib/schema/` maps this onto
 * Schema.org; the reverse dependency would make the site's own model hostage to
 * a serialisation format.
 */

import { type SocialLink, site, socials } from '~/config/site'

export interface ProfileAddress {
  locality: string
  country: string
}

export interface ProfileOrganization {
  /** Stable and never translated, so the entity keeps one identity. */
  id: string
  name: string
  /** The organisation's own site. Omitted rather than guessed. */
  url?: string
  address?: ProfileAddress
}

export interface EmploymentRecord {
  organization: ProfileOrganization
  /** The English title, as the resume states it. Localised wording lives in the case study's eyebrow. */
  role: string
  /** Month precision, matching the resume — a day would be invented. */
  startDate: string
  /** Absent while the role is current. */
  endDate?: string
  /** The case study on this site that documents the work, if one exists. */
  caseStudySlug?: string
}

export interface EducationRecord {
  organization: ProfileOrganization
  credential: string
  startDate: string
  /** Absent while the programme is in progress. */
  endDate?: string
}

export interface PersonProfile {
  name: string
  /** The full legal form used on the resume. */
  alternateName: string
  jobTitle: string
  description: string
  url: string
  /** Absolute; Schema.org consumers do not resolve relative paths. */
  image: string
  email: string
  address: ProfileAddress
  /** The stack the About page lists, in the order it lists it. */
  skills: readonly string[]
  /** Subject areas, as distinct from the tools in `skills`. */
  knowsAbout: readonly string[]
  socials: readonly SocialLink[]
  employment: readonly EmploymentRecord[]
  education: readonly EducationRecord[]
}

const COTONOU: ProfileAddress = { country: 'Benin', locality: 'Cotonou' }

/**
 * Every organisation the profile refers to, in one registry so that an entity
 * referenced from two places — a case study and an employment record — is the
 * same entity rather than two spellings of one name.
 *
 * The URLs are the ones the resume already publishes.
 */
export const organizations = {
  agenceBenco: { address: COTONOU, id: 'agence-benco', name: 'Agence Benco', url: 'https://www.agencebenco.com/' },
  bftGroup: { address: COTONOU, id: 'bft-group', name: 'BFT Group', url: 'https://www.bftgroup.co/' },
  esgis: { address: COTONOU, id: 'esgis-benin', name: 'ESGIS Benin', url: 'https://www.esgis.bj/' },
  tecSarl: { address: COTONOU, id: 'tec-sarl', name: 'TEC SARL', url: 'https://tec-sarl.com/' }
} as const satisfies Record<string, ProfileOrganization>

/**
 * The members of `site.stack` that are languages rather than frameworks.
 *
 * Kept as an explicit list because a project's `tags` mix the two freely, and
 * claiming Spring Boot as a programming language would be wrong. A test asserts
 * every entry is still part of the declared stack.
 */
export const programmingLanguages = ['Java', 'Kotlin', 'TypeScript', 'Python'] as const

/**
 * Subject areas the site actually demonstrates, each traceable to visible copy:
 * the role line and site description name distributed architecture and backend
 * services, the hero and the OpenCBS case study name domain modelling and core
 * banking, the case study's own tech list names microservices, and `/now`
 * describes the cloud-native track past KCNA.
 *
 * This list is deliberately short. It is not a keyword field.
 */
const expertise = [
  'Software Engineering',
  'Backend Development',
  'Distributed Systems',
  'Domain-Driven Design',
  'Microservices',
  'Core Banking Systems',
  'Cloud Native'
] as const

export const profile: PersonProfile = {
  address: COTONOU,
  alternateName: 'Wilfried Kirin AGO',
  description: site.description,
  education: [
    {
      credential: "Master's Degree in Computer Science — Software Engineering",
      organization: organizations.esgis,
      startDate: '2024-09'
    },
    {
      credential: "Bachelor's Degree in Computer Science — Software Engineering",
      endDate: '2023-07',
      organization: organizations.esgis,
      startDate: '2019-09'
    }
  ],
  email: site.email,
  // Newest first, the order the resume and the work index both use.
  employment: [
    {
      caseStudySlug: 'opencbs-core-banking',
      organization: organizations.bftGroup,
      role: 'Backend Developer',
      startDate: '2024-08'
    },
    {
      caseStudySlug: 'passmi-ticketing',
      endDate: '2024-07',
      organization: organizations.agenceBenco,
      role: 'Full Stack Web Developer',
      startDate: '2023-11'
    },
    {
      caseStudySlug: 'tec-internal-tools',
      endDate: '2023-03',
      organization: organizations.tecSarl,
      role: 'Full Stack Web Developer Intern',
      startDate: '2022-12'
    }
  ],
  image: `${site.origin}${site.portrait}`,
  jobTitle: site.role,
  knowsAbout: expertise,
  name: site.name,
  skills: site.stack,
  socials,
  url: `${site.origin}/`
}

/** The role with no end date. There is at most one, and the hero names it. */
export const currentEmployment = profile.employment.find((record) => record.endDate === undefined)

/** The employment record a case study documents, if the case study is one. */
export function employmentForCaseStudy(slug: string): EmploymentRecord | undefined {
  return profile.employment.find((record) => record.caseStudySlug === slug)
}
