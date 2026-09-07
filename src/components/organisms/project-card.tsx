'use client'

import { type MouseEvent } from 'react'
import { ViewTransition } from 'react'

import * as stylex from '@stylexjs/stylex'
import { ArrowUpRightIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { Link } from '~/i18n/navigation'
import { type Project } from '~/lib/content'
import { titleTransitionName } from '~/lib/view-transitions'
import { icon } from '~/styles/icon'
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
    backgroundColor: { ':hover': color.surfaceRaised, default: color.surface },
    borderColor: { ':hover': color.borderAccent, default: color.border },
    borderRadius: radius.lg,
    borderStyle: 'solid',
    borderWidth: '1px',
    boxShadow: { ':hover': shadow.md, default: 'none' },
    display: 'flex',
    flexDirection: 'column',
    padding: { default: space.x6, [media.sm]: space.x5 },
    position: 'relative',
    transitionDuration: motion.base,
    transitionProperty: 'background-color, border-color, box-shadow',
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
    borderRadius: radius.lg,
    inset: 0,
    position: 'absolute',
    zIndex: 0
  },
  meta: {
    alignItems: 'center',
    color: color.fgSubtle,
    display: 'flex',
    flexWrap: 'wrap',
    fontFamily: font.mono,
    fontSize: fontSize.xs3,
    gap: space.x3,
    letterSpacing: letterSpacing.wide,
    marginBottom: space.x4,
    pointerEvents: 'none',
    position: 'relative',
    textTransform: 'uppercase',
    zIndex: 1
  },
  metaPrimary: {
    color: color.accent
  },
  title: {
    color: color.fg,
    fontFamily: font.display,
    fontSize: fontSize.xl,
    fontWeight: fontWeight.regular,
    letterSpacing: letterSpacing.tight,
    lineHeight: lineHeight.snug,
    marginBottom: space.x2,
    pointerEvents: 'none',
    position: 'relative',
    zIndex: 1
  },
  description: {
    color: color.fgMuted,
    fontSize: fontSize.base,
    marginBottom: space.x5,
    pointerEvents: 'none',
    position: 'relative',
    zIndex: 1
  },
  tags: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: space.x2,
    listStyle: 'none',
    margin: 0,
    marginBottom: space.x5,
    padding: 0,
    position: 'relative',
    zIndex: 1
  },
  tag: {
    backgroundColor: { ':hover': color.accentSurface, default: color.surfaceOverlay },
    borderRadius: radius.sm,
    color: { ':hover': color.accent, default: color.fgMuted },
    display: 'inline-block',
    fontFamily: font.mono,
    fontSize: fontSize.xs3,
    paddingBlock: space.x1,
    paddingInline: space.x2,
    transitionDuration: motion.fast,
    transitionProperty: 'color, background-color',
    transitionTimingFunction: motion.ease
  },
  bottom: {
    alignItems: 'baseline',
    display: 'flex',
    flexWrap: 'wrap',
    gap: space.x4,
    justifyContent: 'space-between',
    marginTop: 'auto',
    position: 'relative',
    zIndex: 1
  },
  stat: {
    alignItems: 'baseline',
    display: 'flex',
    gap: space.x2,
    pointerEvents: 'none'
  },
  statNumber: {
    color: color.accent,
    fontFamily: font.display,
    fontSize: fontSize.xl
  },
  statLabel: {
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs3
  },
  actions: {
    display: 'flex',
    flexWrap: 'wrap',
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    gap: space.x4
  },
  action: {
    alignItems: 'center',
    color: { ':hover': color.accent, default: color.fgMuted },
    display: 'inline-flex',
    gap: space.x1,
    transitionDuration: motion.fast,
    transitionProperty: 'color',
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
      slug,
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
    } = project,
    t = useTranslations('projects'),
    isContribution = kind === 'contribution',
    primaryHref = isContribution ? (prUrl ?? link) : (repo ?? link),
    primaryLabel = isContribution ? t('viewPr') : t('viewRepo'),
    headerLabel = isContribution && upstream ? upstream : t(`kind.${kind}`)

  return (
    <article {...stylex.props(styles.card, compact && styles.compact)}>
      <Link
        href={permalink}
        transitionTypes={['nav-forward']}
        aria-label={`${title}: project notes`}
        {...stylex.props(styles.cardLink)}
      >
        <span className="visually-hidden">{title}</span>
      </Link>

      <p {...stylex.props(styles.meta)}>
        <span {...stylex.props(styles.metaPrimary)}>{headerLabel}</span>
        {isContribution && prNumber !== undefined && <span>#{prNumber}</span>}
        <span>{year}</span>
        {status && <span>{t(`status.${status}`)}</span>}
      </p>

      <ViewTransition default="none" name={titleTransitionName('projects', slug)} share="text-morph">
        <h3 {...stylex.props(styles.title)}>{title}</h3>
      </ViewTransition>
      <p {...stylex.props(styles.description)}>{description}</p>

      {tags.length > 0 && (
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
          <a
            href={primaryHref}
            target="_blank"
            rel="noreferrer"
            onClick={stopPropagation}
            {...stylex.props(styles.action)}
          >
            {primaryLabel} <ArrowUpRightIcon aria-hidden="true" {...stylex.props(icon.inline)} />
          </a>
        </div>
      </div>
    </article>
  )
}
