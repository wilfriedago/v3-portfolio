import { type ReactNode } from 'react'
import { ViewTransition } from 'react'

import * as stylex from '@stylexjs/stylex'
import { ArrowRightIcon } from 'lucide-react'

import { WorkDiagram } from '~/components/molecules/work-diagram'

import { Link } from '~/i18n/navigation'
import { type Work } from '~/lib/content'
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
    borderRadius: radius.xl,
    borderStyle: 'solid',
    borderWidth: '1px',
    boxShadow: { ':hover': shadow.lg, default: 'none' },
    display: 'grid',
    gridTemplateColumns: { default: '1fr 1fr', [media.md]: '1fr' },
    overflow: 'hidden',
    transform: { ':hover': 'translateY(-2px)', default: 'none' },
    transitionDuration: motion.base,
    transitionProperty: 'background-color, border-color, box-shadow, transform',
    transitionTimingFunction: motion.ease
  },
  content: {
    alignItems: 'flex-start',
    display: 'flex',
    flexDirection: 'column',
    padding: { default: space.x8, [media.sm]: space.x6 }
  },
  description: {
    color: color.fgMuted,
    fontSize: fontSize.base,
    marginBottom: space.x5
  },
  eyebrow: {
    color: color.accent,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    letterSpacing: letterSpacing.wide,
    marginBottom: space.x3
  },
  link: {
    alignItems: 'center',
    color: color.accent,
    display: 'inline-flex',
    fontFamily: font.mono,
    fontSize: fontSize.sm,
    gap: space.x2,
    marginTop: 'auto'
  },
  small: {
    gridTemplateColumns: '1fr'
  },
  stat: {
    alignItems: 'baseline',
    display: 'flex',
    gap: space.x2,
    marginBottom: space.x5
  },
  statLabel: {
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs
  },
  statNumber: {
    color: color.accent,
    fontFamily: font.display,
    fontSize: fontSize.xl2
  },
  tag: {
    backgroundColor: color.surfaceOverlay,
    borderRadius: radius.sm,
    color: color.fgMuted,
    fontFamily: font.mono,
    fontSize: fontSize.xs3,
    paddingBlock: space.x1,
    paddingInline: space.x2
  },
  tags: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: space.x2,
    listStyle: 'none',
    margin: 0,
    marginBottom: space.x5,
    padding: 0
  },
  title: {
    color: color.fg,
    fontFamily: font.display,
    fontSize: { default: fontSize.xl2, [media.sm]: fontSize.xl },
    fontWeight: fontWeight.regular,
    letterSpacing: letterSpacing.tight,
    lineHeight: lineHeight.snug,
    marginBottom: space.x3
  },
  visual: {
    alignItems: 'center',
    backgroundColor: color.bgSubtle,
    borderInlineEndColor: color.border,
    borderInlineEndStyle: 'solid',
    borderInlineEndWidth: { default: '1px', [media.md]: 0 },
    display: 'flex',
    justifyContent: 'center',
    minHeight: { default: '220px', [media.md]: '160px' },
    padding: space.x6
  },
  visualSmall: {
    borderBottomColor: color.border,
    borderBottomStyle: 'solid',
    borderBottomWidth: '1px',
    borderInlineEndWidth: 0,
    minHeight: '150px'
  }
})

export type WorkCardVariant = 'hero' | 'small'

interface WorkCardProps {
  href: string
  /** Pairs this title with the heading it opens. */
  transitionName: string
  eyebrow: string
  title: string
  description: string
  tech: string[]
  variant?: WorkCardVariant
  stat?: Work['stat']
  diagram?: Work['diagram']
  visual?: ReactNode
  /** Supplied by the caller so the label can be translated. */
  linkLabel: string
}

export function WorkCard({
  href,
  transitionName,
  eyebrow,
  title,
  description,
  tech,
  variant = 'hero',
  stat,
  diagram,
  visual,
  linkLabel
}: WorkCardProps) {
  const small = variant === 'small'
  const content = visual ?? (diagram ? <WorkDiagram {...diagram} /> : null)

  return (
    <Link
      href={href}
      transitionTypes={['nav-forward']}
      aria-label={`${title} case study`}
      {...stylex.props(styles.card, small && styles.small)}
    >
      {content && <div {...stylex.props(styles.visual, small && styles.visualSmall)}>{content}</div>}

      <div {...stylex.props(styles.content)}>
        <p {...stylex.props(styles.eyebrow)}>{eyebrow}</p>
        <ViewTransition default="none" name={transitionName} share="text-morph">
          <h3 {...stylex.props(styles.title)}>{title}</h3>
        </ViewTransition>
        <p {...stylex.props(styles.description)}>{description}</p>

        {tech.length > 0 && (
          <ul {...stylex.props(styles.tags)}>
            {tech.map((item) => (
              <li key={item} {...stylex.props(styles.tag)}>
                {item}
              </li>
            ))}
          </ul>
        )}

        {stat && (
          <p {...stylex.props(styles.stat)}>
            <span {...stylex.props(styles.statNumber)}>{stat.number}</span>
            <span {...stylex.props(styles.statLabel)}>{stat.label}</span>
          </p>
        )}

        <span {...stylex.props(styles.link)}>
          {linkLabel}
          <ArrowRightIcon aria-hidden="true" {...stylex.props(icon.inline)} />
        </span>
      </div>
    </Link>
  )
}
