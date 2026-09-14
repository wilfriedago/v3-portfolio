import { socials } from '~/config/site'

/**
 * Recent public activity, from GitHub's events feed.
 *
 * The token is optional and carries no scopes — everything read here is public.
 * Without one the API allows sixty requests an hour per IP, which on shared
 * hosting is a budget split with strangers, so the response is cached for an
 * hour either way. Failures return `null` and the caller renders nothing; see
 * `wakatime.ts` for why that is the contract.
 *
 * GitHub only keeps ninety days of events and only ever reports public ones, so
 * a quiet stretch legitimately returns an empty list.
 */

/** The account to read, taken from the GitHub link rather than named twice. */
function login(): string | null {
  const url = socials.find((social) => social.label === 'GitHub')?.href
  return url ? new URL(url).pathname.replaceAll('/', '') || null : null
}

/** The event types worth a line. Everything else is repository housekeeping. */
const KINDS = {
  CreateEvent: 'created',
  ForkEvent: 'forked',
  IssuesEvent: 'issue',
  PullRequestEvent: 'pullRequest',
  PushEvent: 'pushed',
  ReleaseEvent: 'released',
  WatchEvent: 'starred'
} as const

export type ActivityKind = (typeof KINDS)[keyof typeof KINDS]

export interface Activity {
  id: string
  kind: ActivityKind
  /** `owner/name`, shown as-is. */
  repo: string
  url: string
  date: string
  /** The pull request, issue or release this was about. */
  title?: string
  /** Pushes only. Kept a number so the plural rule can do its job. */
  commits?: number
}

interface GithubEvent {
  id: string
  type: keyof typeof KINDS | string
  created_at: string
  repo?: { name: string }
  payload?: {
    action?: string
    commits?: unknown[]
    size?: number
    issue?: { html_url: string; title: string }
    pull_request?: { html_url: string; title: string }
    ref_type?: string
    release?: { html_url: string; name?: string; tag_name?: string }
  }
}

/** Where the event points: the thing itself when it has a page, else the repo. */
function target(event: GithubEvent, repo: string): { url: string; title?: string; commits?: number } {
  const { payload } = event
  const repoUrl = `https://github.com/${repo}`

  switch (event.type) {
    case 'PullRequestEvent': {
      return { title: payload?.pull_request?.title, url: payload?.pull_request?.html_url ?? repoUrl }
    }
    case 'IssuesEvent': {
      return { title: payload?.issue?.title, url: payload?.issue?.html_url ?? repoUrl }
    }
    case 'ReleaseEvent': {
      return {
        title: payload?.release?.name ?? payload?.release?.tag_name,
        url: payload?.release?.html_url ?? repoUrl
      }
    }
    case 'PushEvent': {
      // `size` is the true count; `commits` is capped at twenty by the API.
      return { commits: payload?.size ?? payload?.commits?.length ?? 0, url: `${repoUrl}/commits` }
    }
    default: {
      return { url: repoUrl }
    }
  }
}

export async function getActivity(limit = 5): Promise<Activity[] | null> {
  const user = login()

  if (!user) {
    return null
  }

  const token = process.env.GITHUB_ACCESS_TOKEN

  try {
    const response = await fetch(`https://api.github.com/users/${user}/events/public?per_page=30`, {
      headers: {
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      next: { revalidate: 3600 }
    })

    if (!response.ok) {
      // oxlint-disable-next-line no-console -- a silent integration is a dead one
      console.warn(`GitHub: ${response.status} ${response.statusText}`)
      return null
    }

    const events = (await response.json()) as GithubEvent[]

    if (!Array.isArray(events)) {
      return null
    }

    return events
      .filter((event): event is GithubEvent & { type: keyof typeof KINDS } => event.type in KINDS)
      .filter((event) => Boolean(event.repo?.name))
      .slice(0, limit)
      .map((event) => {
        const repo = event.repo?.name ?? ''
        const { url, title, commits } = target(event, repo)
        return { commits, date: event.created_at, id: event.id, kind: KINDS[event.type], repo, title, url }
      })
  } catch (error) {
    // oxlint-disable-next-line no-console -- as above
    console.warn('GitHub: request failed', error)
    return null
  }
}
