import { toolResult } from '~/lib/webmcp/adapter'
import { type PortfolioSnapshot } from '~/lib/webmcp/snapshot'

/**
 * The read-only tools, available on every page.
 *
 * Each one answers a question the site already answers in prose, in a shape an
 * agent does not have to parse a page to get. They are all annotated
 * `readOnlyHint: true` and `consequentialHint: false`, which is not a formality:
 * those hints are how a calling agent decides whether it may act without asking
 * the user first, and every tool here is safe to call unprompted because none
 * of them changes anything or reveals anything that is not already published.
 *
 * `untrustedContentHint` is deliberately absent. It marks answers containing
 * content this site did not write — other people's comments, scraped text — and
 * there is none: every field comes from the repository's own content, reviewed
 * in a pull request before it ships. Setting it anyway would make a genuine
 * warning elsewhere mean less.
 *
 * What none of them can reach: anything not in `PortfolioSnapshot`. No
 * environment variables, no Spotify or WakaTime credentials, no analytics, no
 * request headers, no filesystem. The snapshot is built on the server from the
 * profile and the published content, and is the whole of what the browser is
 * given.
 *
 * Answers are summaries with a `markdown` URL for the full text, not the full
 * text — Chrome's budget for one tool's output is around 1.5K characters, and a
 * case study is many times that.
 */

/** Names are limited to 30 characters and descriptions to 500. */
export function createReadOnlyTools(snapshot: PortfolioSnapshot): WebMCP.ModelContextTool[] {
  const readOnly = { consequentialHint: false, readOnlyHint: true } as const

  return [
    {
      name: 'get_profile',
      title: 'Get profile',
      description:
        'Who this portfolio belongs to: name, current role, location, the technologies used daily, the subject areas worked in, and links to professional profiles. Use this to answer questions about who the person is or what they specialise in.',
      annotations: readOnly,
      execute: () => toolResult({ ...snapshot.person, links: snapshot.links }, snapshot.links.about)
    },
    {
      name: 'get_projects',
      title: 'List projects',
      description:
        'List every project and case study in the portfolio, each with its slug, kind (case-study, personal or contribution), year, technologies and a one-line summary. Call get_project with a slug for the detail of any one of them.',
      annotations: readOnly,
      execute: () =>
        toolResult(
          snapshot.projects.map((project) => ({
            kind: project.kind,
            slug: project.slug,
            summary: project.summary,
            tech: project.tech,
            title: project.title,
            year: project.year
          })),
          snapshot.links.works
        )
    },
    {
      name: 'get_project',
      title: 'Get project details',
      description:
        'Retrieve structured information about one project or case study by its slug: what it is, when it was built, the technologies involved, the repository and live URLs where they exist, and a link to the full write-up as Markdown.',
      inputSchema: {
        type: 'object',
        properties: {
          slug: {
            type: 'string',
            description: 'The project slug, as returned by get_projects (for example "opencbs-core-banking").'
          }
        },
        required: ['slug']
      },
      annotations: readOnly,
      execute: ({ slug }) => {
        /*
         * The input is a slug from this site's own list, so it is checked
         * against that list rather than sanitised: an unknown value is answered
         * with the valid ones instead of being interpolated into anything.
         */
        const project = snapshot.projects.find((candidate) => candidate.slug === slug)

        if (!project) {
          return toolResult({
            error: `No project with slug "${String(slug)}".`,
            available: snapshot.projects.map((candidate) => candidate.slug)
          })
        }

        return toolResult(project, project.markdown)
      }
    },
    {
      name: 'get_experience',
      title: 'Get work experience',
      description:
        'Professional history: each role held, the organisation, its location, the start and end dates (an absent end date means the role is current), and a link to the case study documenting that work where one exists. Includes education.',
      annotations: readOnly,
      execute: () =>
        toolResult({ education: snapshot.education, experience: snapshot.experience }, snapshot.resume.markdown)
    },
    {
      name: 'get_resume',
      title: 'Get resume',
      description:
        'The canonical resume URLs: the downloadable PDF, and the same experience as structured Markdown. Returns links rather than file contents — fetch either URL directly to read it.',
      annotations: readOnly,
      execute: () =>
        toolResult({
          markdown: snapshot.resume.markdown,
          note: 'The PDF is the canonical artefact for a human reader; the Markdown is the same history as text.',
          pdf: snapshot.resume.pdf
        })
    }
  ]
}
