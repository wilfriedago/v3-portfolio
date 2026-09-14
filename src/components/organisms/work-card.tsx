import { type ReactNode } from 'react'
import { ViewTransition } from 'react'

import * as stylex from '@stylexjs/stylex'
import { ArrowRightIcon } from 'lucide-react'

import { WorkDiagram } from '~/components/molecules/work-diagram'

import { Link } from '~/i18n/navigation'
import { type Work } from '~/lib/content'
import { icon } from '~/styles/icon'

import styles from './work-card.styles'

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

  /*
   * The whole card is clickable, but only the link carries the title.
   *
   * It used to be one `<a>` wrapped around everything with an `aria-label`
   * naming the case study, which put the diagram's own words — "Teller → Cash
   * operation → Domain model" — inside a link whose accessible name never
   * mentioned them. That is the mismatch WCAG 2.5.3 is about: what a person
   * reads and what a screen reader announces have to agree, and here they could
   * not, because the visible text of the card is far more than any sensible
   * name for it.
   *
   * So the link is an overlay covering the card with the title inside it, and
   * the content sits outside. The name is exactly the title, the click target
   * is still the whole card, and nothing about it looks different. This is the
   * pattern `ProjectCard` already uses.
   */
  return (
    <div {...stylex.props(styles.card, small && styles.small)}>
      <Link href={href} transitionTypes={['nav-forward']} {...stylex.props(styles.cardLink)}>
        <span className="visually-hidden">{title}</span>
      </Link>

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
    </div>
  )
}
