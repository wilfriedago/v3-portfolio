import * as stylex from '@stylexjs/stylex'
import {
  ArrowUpRightIcon,
  CircleDotIcon,
  FolderPlusIcon,
  GitCommitHorizontalIcon,
  GitForkIcon,
  GitPullRequestIcon,
  StarIcon,
  TagIcon
} from 'lucide-react'
import { getTranslations } from 'next-intl/server'

import { socials } from '~/config/site'
import { type Locale } from '~/i18n/routing'
import { type ActivityKind, getActivity } from '~/lib/github'
import { relativeTime } from '~/lib/time'
import { icon } from '~/styles/icon'

import styles from './github-activity.styles'

/** One glyph per kind, so the shape of the week is readable before the words. */
const ICONS: Record<ActivityKind, typeof StarIcon> = {
  created: FolderPlusIcon,
  forked: GitForkIcon,
  issue: CircleDotIcon,
  pullRequest: GitPullRequestIcon,
  pushed: GitCommitHorizontalIcon,
  released: TagIcon,
  starred: StarIcon
}

/**
 * Recent public activity, from GitHub.
 *
 * Renders nothing when the feed is unreachable or genuinely empty — a quiet
 * fortnight is not an error state worth announcing, and an empty list on a page
 * about the work reads worse than no list.
 *
 * The icon repeats what the verb beside it already says, so it is hidden from
 * assistive technology rather than labelled twice.
 */
export async function GithubActivity({ locale }: { locale: Locale }) {
  const events = await getActivity()

  if (!events || events.length === 0) {
    return null
  }

  const t = await getTranslations('activity')
  const profile = socials.find((social) => social.label === 'GitHub')?.href

  return (
    <div>
      <ul {...stylex.props(styles.list)}>
        {events.map((event) => {
          const Icon = ICONS[event.kind]

          return (
            <li key={event.id} {...stylex.props(styles.item)}>
              <Icon aria-hidden="true" {...stylex.props(icon.inline, styles.mark)} />

              <p {...stylex.props(styles.line)}>
                <span {...stylex.props(styles.kind)}>{t(`kind.${event.kind}`)} </span>
                <a href={event.url} target="_blank" rel="noreferrer" {...stylex.props(styles.repo)}>
                  {event.repo}
                </a>
                {event.title && <span> — {event.title}</span>}
                {Boolean(event.commits) && <span> — {t('commits', { count: event.commits ?? 0 })}</span>}
              </p>

              <time dateTime={event.date} {...stylex.props(styles.date)}>
                {relativeTime(event.date, locale)}
              </time>
            </li>
          )
        })}
      </ul>

      {profile && (
        <a href={profile} target="_blank" rel="noreferrer" {...stylex.props(styles.all)}>
          {t('githubLink')}
          <ArrowUpRightIcon aria-hidden="true" {...stylex.props(icon.inline)} />
        </a>
      )}
    </div>
  )
}
