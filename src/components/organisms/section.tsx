import * as stylex from '@stylexjs/stylex'
import type { ReactNode } from 'react'

import { Container } from '~/components/atoms/container'
import { media } from '~/styles/media.stylex'
import { color, font, fontSize, fontWeight, letterSpacing, motion, space } from '~/styles/tokens.stylex'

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
})

const styles = stylex.create({
  section: {
    position: 'relative',
    paddingBlock: { default: space.x24, [media.md]: space.x20 }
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
    animationName: { default: rise, [media.reducedMotion]: 'none' },
    animationDuration: '700ms',
    animationTimingFunction: motion.easeOut,
    animationFillMode: 'both',
    animationTimeline: 'view()',
    animationRange: 'entry 0% cover 25%'
  },
  header: {
    display: 'flex',
    alignItems: { default: 'baseline', [media.md]: 'flex-start' },
    justifyContent: 'space-between',
    flexDirection: { default: 'row', [media.md]: 'column' },
    gap: { default: space.x8, [media.md]: space.x3 },
    marginBottom: { default: space.x16, [media.md]: space.x10 },
    paddingBottom: space.x6,
    borderBottomWidth: '1px',
    borderBottomStyle: 'solid',
    borderBottomColor: color.border
  },
  title: {
    fontFamily: font.display,
    fontSize: { default: fontSize.xl3, [media.sm]: fontSize.xl2 },
    fontWeight: fontWeight.regular,
    letterSpacing: letterSpacing.tighter,
    color: color.fg
  },
  num: {
    fontFamily: font.mono,
    fontSize: fontSize.sm,
    color: color.accentDim,
    marginRight: space.x4,
    verticalAlign: '6px'
  },
  meta: {
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    color: color.fgSubtle,
    letterSpacing: letterSpacing.wide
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
          <h2 id={headingId} {...stylex.props(styles.title)}>
            <span {...stylex.props(styles.num)}>{num}</span>
            {title}
          </h2>
          {meta ? <div {...stylex.props(styles.meta)}>{meta}</div> : null}
        </div>
        {children}
      </Container>
    </section>
  )
}
