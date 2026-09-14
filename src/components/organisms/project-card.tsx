'use client'

import { type MouseEvent } from 'react'
import { ViewTransition } from 'react'

import * as stylex from '@stylexjs/stylex'
import { ArrowUpRightIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { Link } from '~/i18n/navigation'
import { type Work, yearOf } from '~/lib/content'
import { titleTransitionName } from '~/lib/view-transitions'
import { kindMessageKey } from '~/lib/work'
import { icon } from '~/styles/icon'

import styles from './project-card.styles'

interface ProjectCardProps {
  /**
   * The whole Velite entry: the card reads what it needs rather than taking 15
   * props. Renders the `personal` and `contribution` kinds — a case study gets
   * the editorial `WorkCard` instead.
   */
  project: Work
  compact?: boolean
}

function stopPropagation(event: MouseEvent) {
  event.stopPropagation()
}

export function ProjectCard({ project, compact = false }: ProjectCardProps) {
  const {
    permalink,
    slug,
    title,
    description,
    kind,
    tech,
    link,
    repo,
    liveUrl,
    liveLabel,
    upstream,
    prUrl,
    prNumber,
    status,
    stat
  } = project
  const t = useTranslations('work')
  const isContribution = kind === 'contribution'
  const primaryHref = isContribution ? (prUrl ?? link) : (repo ?? link)
  const primaryLabel = isContribution ? t('viewPr') : t('viewRepo')
  const headerLabel = isContribution && upstream ? upstream : t(`kind.${kindMessageKey(kind)}`)

  return (
    <article {...stylex.props(styles.card, compact && styles.compact)}>
      <Link
        href={permalink}
        transitionTypes={['nav-forward']}
        aria-label={`${title}: notes`}
        {...stylex.props(styles.cardLink)}
      >
        <span className="visually-hidden">{title}</span>
      </Link>

      <p {...stylex.props(styles.meta)}>
        <span {...stylex.props(styles.metaPrimary)}>{headerLabel}</span>
        {isContribution && prNumber !== undefined && <span>#{prNumber}</span>}
        <span>{yearOf(project)}</span>
        {status && <span>{t(`status.${status}`)}</span>}
      </p>

      <ViewTransition default="none" name={titleTransitionName('works', slug)} share="text-morph">
        <h3 {...stylex.props(styles.title)}>{title}</h3>
      </ViewTransition>
      <p {...stylex.props(styles.description)}>{description}</p>

      {tech.length > 0 && (
        <ul {...stylex.props(styles.tags)}>
          {tech.map((item) => (
            <li key={item}>
              <Link
                href={`/works?tech=${encodeURIComponent(item)}`}
                onClick={stopPropagation}
                {...stylex.props(styles.tag)}
              >
                {item}
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div {...stylex.props(styles.bottom)}>
        {stat ? (
          <span {...stylex.props(styles.stat)}>
            <span {...stylex.props(styles.statNumber)}>{stat.number}</span>
            <span {...stylex.props(styles.statLabel)}>{stat.label}</span>
          </span>
        ) : (
          <span />
        )}

        <div {...stylex.props(styles.actions)}>
          {liveUrl && (
            <a
              href={liveUrl}
              target="_blank"
              rel="noreferrer"
              onClick={stopPropagation}
              {...stylex.props(styles.action)}
            >
              {liveLabel ?? t('liveDemo')} <ArrowUpRightIcon aria-hidden="true" {...stylex.props(icon.inline)} />
            </a>
          )}
          {primaryHref && (
            <a
              href={primaryHref}
              target="_blank"
              rel="noreferrer"
              onClick={stopPropagation}
              {...stylex.props(styles.action)}
            >
              {primaryLabel} <ArrowUpRightIcon aria-hidden="true" {...stylex.props(icon.inline)} />
            </a>
          )}
        </div>
      </div>
    </article>
  )
}
