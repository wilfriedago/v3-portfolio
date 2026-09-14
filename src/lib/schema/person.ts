import {
  type EducationalOrganizationLeaf,
  type OccupationLeaf,
  type OrganizationLeaf,
  type PersonLeaf,
  type PostalAddressLeaf
} from 'schema-dts'

import { type PersonProfile, type ProfileAddress, type ProfileOrganization } from '~/config/profile'
import { routing } from '~/i18n/routing'
import { getWorkEntries } from '~/lib/content'
import { OCCUPATION_ID, PERSON_ID, organizationId, ref } from '~/lib/schema/ids'

function toAddress(address: ProfileAddress): PostalAddressLeaf {
  return { '@type': 'PostalAddress', addressCountry: address.country, addressLocality: address.locality }
}

/**
 * `sameAs` is for URLs that identify the same person elsewhere, so the mail
 * link is dropped: an address is a way to reach him, not another profile of him.
 */
function sameAs(profile: PersonProfile): string[] {
  return profile.socials.filter((social) => !social.href.startsWith('mailto:')).map((social) => social.href)
}

/**
 * Folds the technologies the case studies actually name into the profile's
 * subject areas.
 *
 * The curated list in `profile.ts` covers domains; this adds the tools the work
 * itself puts on the page, so a new case study widens `knowsAbout` without
 * anyone maintaining a second list. Read from the default locale only — the
 * tech names are identical across translations, and the person is one entity
 * whose description must not change with the language being served.
 */
export function withDemonstratedSkills(profile: PersonProfile): PersonProfile {
  const fromWork = getWorkEntries(routing.defaultLocale).flatMap((entry) => entry.tech)
  return { ...profile, knowsAbout: [...new Set([...profile.knowsAbout, ...profile.skills, ...fromWork])] }
}

export function createOrganizationSchema(organization: ProfileOrganization): OrganizationLeaf {
  return {
    '@type': 'Organization',
    '@id': organizationId(organization.id),
    name: organization.name,
    ...(organization.address && { address: toAddress(organization.address) }),
    ...(organization.url && { url: organization.url })
  }
}

export function createEducationalOrganizationSchema(organization: ProfileOrganization): EducationalOrganizationLeaf {
  return {
    '@type': 'EducationalOrganization',
    '@id': organizationId(organization.id),
    name: organization.name,
    ...(organization.address && { address: toAddress(organization.address) }),
    ...(organization.url && { url: organization.url })
  }
}

/**
 * The current role as a profession, which is what the About page's "Role" row
 * and the hero both state. Past roles are not occupations he holds; they are
 * carried by the employment history on the `Person` instead.
 */
export function createOccupationSchema(profile: PersonProfile): OccupationLeaf {
  return {
    '@type': 'Occupation',
    '@id': OCCUPATION_ID,
    name: profile.jobTitle,
    // `occupationLocation` takes an administrative area, not any place.
    occupationLocation: { '@type': 'City', name: profile.address.locality },
    skills: [...profile.skills]
  }
}

/**
 * The site's owner.
 *
 * Employment is expressed with Schema.org's `Role` wrapper rather than a bare
 * list of organisations, because a portfolio's employment history is mostly
 * about *when*: without the dates, a past employer and a current one are
 * indistinguishable. The organisations themselves are referenced by `@id` and
 * written out once elsewhere in the graph.
 *
 * `hasCredential` lists only finished qualifications; the degree still in
 * progress is represented by the `alumniOf` link alone, which claims
 * attendance and not completion.
 */
export function createPersonSchema(profile: PersonProfile): PersonLeaf {
  const almaMaters = [...new Set(profile.education.map((record) => record.organization.id))]

  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    address: toAddress(profile.address),
    alternateName: profile.alternateName,
    alumniOf: almaMaters.map((id) => ref(organizationId(id))),
    description: profile.description,
    email: `mailto:${profile.email}`,
    hasOccupation: ref(OCCUPATION_ID),
    image: profile.image,
    jobTitle: profile.jobTitle,
    knowsAbout: [...profile.knowsAbout],
    name: profile.name,
    sameAs: sameAs(profile),
    url: profile.url,
    worksFor: profile.employment.map((record) => ({
      '@type': 'OrganizationRole' as const,
      ...(record.endDate && { endDate: record.endDate }),
      roleName: record.role,
      startDate: record.startDate,
      worksFor: ref(organizationId(record.organization.id))
    })),
    ...(profile.education.some((record) => record.endDate) && {
      hasCredential: profile.education
        .filter((record) => record.endDate !== undefined)
        .map((record) => ({
          '@type': 'EducationalOccupationalCredential' as const,
          credentialCategory: 'degree',
          name: record.credential,
          recognizedBy: ref(organizationId(record.organization.id))
        }))
    })
  }
}

/**
 * The organisations the `Person` points at, so that every `@id` it references
 * resolves within the same graph rather than dangling.
 */
export function createPersonOrganizationSchemas(
  profile: PersonProfile
): (OrganizationLeaf | EducationalOrganizationLeaf)[] {
  const educational = new Set(profile.education.map((record) => record.organization.id))
  const seen = new Set<string>()
  const nodes: (OrganizationLeaf | EducationalOrganizationLeaf)[] = []

  for (const record of [...profile.employment, ...profile.education]) {
    const { organization } = record
    if (seen.has(organization.id)) {
      continue
    }
    seen.add(organization.id)
    nodes.push(
      educational.has(organization.id)
        ? createEducationalOrganizationSchema(organization)
        : createOrganizationSchema(organization)
    )
  }

  return nodes
}
