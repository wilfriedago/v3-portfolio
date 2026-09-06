'use client'

import * as stylex from '@stylexjs/stylex'
import { useTranslations } from 'next-intl'
import type { MouseEvent } from 'react'

import { Link } from '~/i18n/navigation'

import type { Project } from '~/lib/content'
import { media } from '~/styles/media.stylex'
import {
  color,
  font,
  fontSize,
  fontWeight,
  letterSpacing,
  lineHeight,
  motion,
  radius,
  shadow,
  space
} from '~/styles/tokens.stylex'

const styles = stylex.create({
  card: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    padding: { default: space.x6, [media.sm]: space.x5 },
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: { default: color.border, ':hover': color.borderAccent },
    borderRadius: radius.lg,
    backgroundColor: { default: color.surface, ':hover': color.surfaceRaised },
    boxShadow: { default: 'none', ':hover': shadow.md },
    transitionProperty: 'background-color, border-color, box-shadow',
    transitionDuration: motion.base,
    transitionTimingFunction: motion.ease
  },
  compact: {
    padding: space.x5
  },
  /*
   * Stretched overlay link: the whole card navigates to the detail page, while
   * the tag and action links above it stay independently clickable.
   */
  cardLink: {
    position: 'absolute',
    inset: 0,
    zIndex: 0,
    borderRadius: radius.lg
  },
  meta: {
    position: 'relative',
    zIndex: 1,
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: space.x3,
    fontFamily: font.mono,
    fontSize: '10px',
    letterSpacing: letterSpacing.wide,
    textTransform: 'uppercase',
    color: color.textTertiary,
    marginBottom: space.x4,
    pointerEvents: 'none'
  },
  metaPrimary: {
    color: color.accent
  },
  title: {
    position: 'relative',
    zIndex: 1,
    fontFamily: font.display,
    fontSize: fontSize.xl,
    fontWeight: fontWeight.regular,
    lineHeight: lineHeight.snug,
    letterSpacing: letterSpacing.tight,
    color: color.text,
    marginBottom: space.x2,
    pointerEvents: 'none'
  },
  description: {
    position: 'relative',
    zIndex: 1,
    fontSize: fontSize.base,
    color: color.textSecondary,
    marginBottom: space.x5,
    pointerEvents: 'none'
  },
  tags: {
    position: 'relative',
    zIndex: 1,
    display: 'flex',
    flexWrap: 'wrap',
    gap: space.x2,
    listStyle: 'none',
    margin: 0,
    padding: 0,
    marginBottom: space.x5
  },
  tag: {
    display: 'inline-block',
    paddingBlock: space.x1,
    paddingInline: space.x2,
    borderRadius: radius.sm,
    backgroundColor: { default: color.surfaceOverlay, ':hover': color.accentSurface },
    fontFamily: font.mono,
    fontSize: '10px',
    color: { default: color.textSecondary, ':hover': color.accent },
    transitionProperty: 'color, background-color',
    transitionDuration: motion.fast,
    transitionTimingFunction: motion.ease
  },
  bottom: {
    position: 'relative',
    zIndex: 1,
    marginTop: 'auto',
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: space.x4
  },
  stat: {
    display: 'flex',
    alignItems: 'baseline',
    gap: space.x2,
    pointerEvents: 'none'
  },
  statNumber: {
    fontFamily: font.display,
    fontSize: fontSize.xl,
    color: color.accent
  },
  statLabel: {
    fontFamily: font.mono,
    fontSize: '10px',
    color: color.textTertiary
  },
  actions: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: space.x4,
    fontFamily: font.mono,
    fontSize: fontSize.xs
  },
  action: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: space.x1,
    color: { default: color.textSecondary, ':hover': color.accent },
    transitionProperty: 'color',
    transitionDuration: motion.fast,
    transitionTimingFunction: motion.ease
  }
})

interface ProjectCardProps {
  /** The whole Velite entry: the card reads what it needs rather than taking 15 props. */
  project: Project
  compact?: boolean
}

function stopPropagation(event: MouseEvent) {
  event.stopPropagation()
}

export function ProjectCard({ project, compact = false }: ProjectCardProps) {
  const {
    permalink,
    title,
    description,
    kind,
    year,
    tags,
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

  const t = useTranslations('projects')
  const isContribution = kind === 'contribution'
  const primaryHref = isContribution ? (prUrl ?? link) : (repo ?? link)
  const primaryLabel = isContribution ? t('viewPr') : t('viewRepo')
  const headerLabel = isContribution && upstream ? upstream : t(`kind.${kind}`)

  return (
    <article {...stylex.props(styles.card, compact && styles.compact)}>
      <Link href={permalink} aria-label={`${title}: project notes`} {...stylex.props(styles.cardLink)}>
        <span className="visually-hidden">{title}</span>
      </Link>

      <p {...stylex.props(styles.meta)}>
        <span {...stylex.props(styles.metaPrimary)}>{headerLabel}</span>
        {isContribution && prNumber ? <span>#{prNumber}</span> : null}
        <span>{year}</span>
        {status ? <span>{t(`status.${status}`)}</span> : null}
      </p>

      <h3 {...stylex.props(styles.title)}>{title}</h3>
      <p {...stylex.props(styles.description)}>{description}</p>

      {tags.length > 0 ? (
        <ul {...stylex.props(styles.tags)}>
          {tags.map((tag) => (
            <li key={tag}>
              <Link
                href={`/projects?tag=${encodeURIComponent(tag)}`}
                onClick={stopPropagation}
                {...stylex.props(styles.tag)}
              >
                #{tag}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}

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
          {liveUrl ? (
            <a
              href={liveUrl}
              target="_blank"
              rel="noreferrer"
              onClick={stopPropagation}
              {...stylex.props(styles.action)}
            >
              {liveLabel ?? t('liveDemo')} <span aria-hidden="true">↗</span>
            </a>
          ) : null}
          <a
            href={primaryHref}
            target="_blank"
            rel="noreferrer"
            onClick={stopPropagation}
            {...stylex.props(styles.action)}
          >
            {primaryLabel} <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </article>
  )
}
