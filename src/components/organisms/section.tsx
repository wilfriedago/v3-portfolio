import  { type ReactNode } from 'react'

import * as stylex from '@stylexjs/stylex'

import { Container } from '~/components/atoms/container'
import { Text } from '~/components/atoms/text'

import { media } from '~/styles/media.stylex'
import { color, motion, space } from '~/styles/tokens.stylex'

/*
 * Transform only, deliberately no opacity. A fade would leave every section
 * below the fold at `opacity: 0` until something scrolls, and a crawler that
 * renders without scrolling would see the page as mostly hidden content. A
 * rise reads almost the same and never hides anything — it also costs no CLS,
 * since transforms do not affect layout.
 */
const rise = stylex.keyframes({
    from: { transform: 'translateY(18px)' },
    to: { transform: 'none' }
  }),
  styles = stylex.create({
    section: {
      paddingBlock: { default: space.x24, [media.md]: space.x20 },
      position: 'relative'
    },
    /*
     * Scroll-driven reveal, in CSS rather than with an IntersectionObserver.
     *
     * This was previously React state seeded from `typeof IntersectionObserver`,
     * which made the server render the revealed state and the client render the
     * hidden one — a hydration mismatch. Expressing it in CSS removes the state
     * entirely, so there is nothing left to mismatch, this stays a server
     * component, and the content is still visible with JavaScript disabled.
     *
     * Browsers without `animation-timeline` fall back to the time timeline: the
     * animation plays once on load and ends visible, which degrades cleanly.
     */
    reveal: {
      animationDuration: '700ms',
      animationFillMode: 'both',
      animationName: { default: rise, [media.reducedMotion]: 'none' },
      animationRange: 'entry 0% cover 25%',
      animationTimeline: 'view()',
      animationTimingFunction: motion.easeOut
    },
    header: {
      alignItems: { default: 'baseline', [media.md]: 'flex-start' },
      borderBottomColor: color.border,
      borderBottomStyle: 'solid',
      borderBottomWidth: '1px',
      display: 'flex',
      flexDirection: { default: 'row', [media.md]: 'column' },
      gap: { default: space.x8, [media.md]: space.x3 },
      justifyContent: 'space-between',
      marginBottom: { default: space.x16, [media.md]: space.x10 },
      paddingBottom: space.x6
    },
    title: {
      color: color.fg
    },
    num: {
      color: color.accentDim,
      marginRight: space.x4,
      verticalAlign: '6px'
    },
    meta: {
      color: color.fgSubtle
    }
  })

interface SectionProps {
  id?: string
  /** The small monospace ordinal shown before the title, e.g. "01". */
  num: string
  title: string
  meta?: string
  children: ReactNode
}

export function Section({ id, num, title, meta, children }: SectionProps) {
  const headingId = id ? `${id}-title` : undefined

  return (
    <section id={id} aria-labelledby={headingId} {...stylex.props(styles.section, styles.reveal)}>
      <Container>
        <div {...stylex.props(styles.header)}>
          <Text variant="heading2" id={headingId} style={styles.title}>
            <Text variant="caption" as="span" style={styles.num}>
              {num}
            </Text>
            {title}
          </Text>
          {meta ? (
            <Text variant="caption" as="div" style={styles.meta}>
              {meta}
            </Text>
          ) : null}
        </div>
        {children}
      </Container>
    </section>
  )
}
