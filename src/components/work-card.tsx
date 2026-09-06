import * as stylex from '@stylexjs/stylex'
import type { ReactNode } from 'react'
import { Link } from '~/i18n/navigation'

import { WorkDiagram } from '~/components/work-diagram'
import type { Work } from '~/lib/content'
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
    display: 'grid',
    gridTemplateColumns: { default: '1fr 1fr', [media.md]: '1fr' },
    overflow: 'hidden',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: { default: color.border, ':hover': color.borderAccent },
    borderRadius: radius.xl,
    backgroundColor: { default: color.surface, ':hover': color.surfaceRaised },
    boxShadow: { default: 'none', ':hover': shadow.lg },
    transform: { default: 'none', ':hover': 'translateY(-2px)' },
    transitionProperty: 'background-color, border-color, box-shadow, transform',
    transitionDuration: motion.base,
    transitionTimingFunction: motion.ease
  },
  small: {
    gridTemplateColumns: '1fr'
  },
  visual: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: { default: '220px', [media.md]: '160px' },
    padding: space.x6,
    backgroundColor: color.bgSubtle,
    borderInlineEndWidth: { default: '1px', [media.md]: 0 },
    borderInlineEndStyle: 'solid',
    borderInlineEndColor: color.border
  },
  visualSmall: {
    borderInlineEndWidth: 0,
    borderBottomWidth: '1px',
    borderBottomStyle: 'solid',
    borderBottomColor: color.border,
    minHeight: '150px'
  },
  content: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    padding: { default: space.x8, [media.sm]: space.x6 }
  },
  eyebrow: {
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    letterSpacing: letterSpacing.wide,
    color: color.accent,
    marginBottom: space.x3
  },
  title: {
    fontFamily: font.display,
    fontSize: { default: fontSize.xl2, [media.sm]: fontSize.xl },
    fontWeight: fontWeight.regular,
    lineHeight: lineHeight.snug,
    letterSpacing: letterSpacing.tight,
    color: color.text,
    marginBottom: space.x3
  },
  description: {
    fontSize: fontSize.base,
    color: color.textSecondary,
    marginBottom: space.x5
  },
  tags: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: space.x2,
    listStyle: 'none',
    margin: 0,
    padding: 0,
    marginBottom: space.x5
  },
  tag: {
    paddingBlock: space.x1,
    paddingInline: space.x2,
    borderRadius: radius.sm,
    backgroundColor: color.surfaceOverlay,
    fontFamily: font.mono,
    fontSize: '10px',
    color: color.textSecondary
  },
  stat: {
    display: 'flex',
    alignItems: 'baseline',
    gap: space.x2,
    marginBottom: space.x5
  },
  statNumber: {
    fontFamily: font.display,
    fontSize: fontSize.xl2,
    color: color.accent
  },
  statLabel: {
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    color: color.textTertiary
  },
  link: {
    marginTop: 'auto',
    display: 'inline-flex',
    alignItems: 'center',
    gap: space.x2,
    fontFamily: font.mono,
    fontSize: fontSize.sm,
    color: color.accent
  }
})

export type WorkCardVariant = 'hero' | 'small'

interface WorkCardProps {
  href: string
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
    <Link href={href} aria-label={`${title} case study`} {...stylex.props(styles.card, small && styles.small)}>
      {content ? <div {...stylex.props(styles.visual, small && styles.visualSmall)}>{content}</div> : null}

      <div {...stylex.props(styles.content)}>
        <p {...stylex.props(styles.eyebrow)}>{eyebrow}</p>
        <h3 {...stylex.props(styles.title)}>{title}</h3>
        <p {...stylex.props(styles.description)}>{description}</p>

        {tech.length > 0 ? (
          <ul {...stylex.props(styles.tags)}>
            {tech.map((item) => (
              <li key={item} {...stylex.props(styles.tag)}>
                {item}
              </li>
            ))}
          </ul>
        ) : null}

        {stat ? (
          <p {...stylex.props(styles.stat)}>
            <span {...stylex.props(styles.statNumber)}>{stat.number}</span>
            <span {...stylex.props(styles.statLabel)}>{stat.label}</span>
          </p>
        ) : null}

        <span {...stylex.props(styles.link)}>
          {linkLabel}
          <span aria-hidden="true">→</span>
        </span>
      </div>
    </Link>
  )
}
