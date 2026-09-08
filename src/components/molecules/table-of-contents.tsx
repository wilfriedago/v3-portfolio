'use client'

import { useEffect, useId, useState } from 'react'

import * as stylex from '@stylexjs/stylex'
import { useTranslations } from 'next-intl'

import { media } from '~/styles/media.stylex'
import { color, font, fontSize, layout, letterSpacing, lineHeight, motion, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  /** Wide: lifted out of the flow so the reading column stays where it is. */
  nav: {
    height: { default: '100%', [media.lg]: 'auto' },
    // Pulled into the gutter beside the 680px column, which is 220px wide at
    // the page's maximum width. Below that there is no gutter to pull into.
    left: { default: `calc(-1 * (200px + ${space.x10}))`, [media.lg]: 'auto' },
    marginBottom: { default: space.none, [media.lg]: space.x10 },
    position: { default: 'absolute', [media.lg]: 'static' },
    top: { default: 0, [media.lg]: 'auto' },
    width: { default: '200px', [media.lg]: 'auto' }
  },
  item: {
    margin: 0
  },
  label: {
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs3,
    letterSpacing: letterSpacing.wider,
    marginBottom: space.x3,
    textTransform: 'uppercase'
  },
  link: {
    color: { ':hover': color.fg, default: color.fgMuted },
    display: 'block',
    fontSize: fontSize.sm,
    lineHeight: lineHeight.snug,
    paddingBlock: space.x1,
    textDecorationLine: 'none',
    transitionDuration: motion.fast,
    transitionProperty: 'color',
    transitionTimingFunction: motion.ease
  },
  /** The section currently under the reading position. */
  linkActive: {
    color: color.accent
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.x1,
    listStyle: 'none',
    margin: 0,
    padding: 0
  },
  nested: {
    borderLeftColor: color.border,
    borderLeftStyle: 'solid',
    borderLeftWidth: '1px',
    marginLeft: space.x2,
    paddingLeft: space.x3
  },
  /** Wide: follows the reader down the article. Narrow: just sits at the top. */
  sticky: {
    maxHeight: { default: `calc(100vh - ${layout.navHeight} - ${space.x16})`, [media.lg]: 'none' },
    overflowY: { default: 'auto', [media.lg]: 'visible' },
    position: { default: 'sticky', [media.lg]: 'static' },
    top: { default: `calc(${layout.navHeight} + ${space.x8})`, [media.lg]: 'auto' }
  }
})

export interface TocEntry {
  title: string
  url: string
  items?: TocEntry[]
}

/** Every `#anchor` in the tree, in document order, for the observer to watch. */
function flatten(entries: TocEntry[]): string[] {
  return entries.flatMap((entry) => [entry.url, ...flatten(entry.items ?? [])])
}

interface TableOfContentsProps {
  entries: TocEntry[]
  /**
   * Below this many headings a list of links is noise rather than navigation —
   * the reader can see the whole article in two scrolls anyway.
   */
  minimum?: number
}

function TocList({ entries, activeId, nested }: { entries: TocEntry[]; activeId: string | null; nested?: boolean }) {
  return (
    <ol {...stylex.props(styles.list, nested && styles.nested)}>
      {entries.map((entry) => (
        <li key={entry.url} {...stylex.props(styles.item)}>
          <a
            href={entry.url}
            aria-current={activeId === entry.url.slice(1) ? 'location' : undefined}
            {...stylex.props(styles.link, activeId === entry.url.slice(1) && styles.linkActive)}
          >
            {entry.title}
          </a>
          {entry.items && entry.items.length > 0 && <TocList entries={entry.items} activeId={activeId} nested />}
        </li>
      ))}
    </ol>
  )
}

/**
 * The article's headings, as an in-page nav.
 *
 * Built from `s.toc()` in the content schema rather than from the rendered DOM,
 * so the list is server-rendered and complete before any JavaScript arrives.
 * The only thing the client adds is which entry is currently being read.
 *
 * That highlight comes from an `IntersectionObserver` over the headings, not
 * from scroll offsets: an observer reports intersections off the main thread,
 * where a scroll listener would run this comparison on every frame of every
 * scroll. The rootMargin discounts the nav's height at the top and most of the
 * viewport at the bottom, which leaves a band just under the nav — so the
 * active entry is the heading you are reading, not the last one to appear at
 * the bottom of the screen.
 */
export function TableOfContents({ entries, minimum = 3 }: TableOfContentsProps) {
  const t = useTranslations('notes')
  const labelId = useId()
  const [activeId, setActiveId] = useState<string | null>(null)
  const anchors = flatten(entries)

  useEffect(() => {
    const headings = flatten(entries)
      .map((anchor) => document.getElementById(anchor.slice(1)))
      .filter((element): element is HTMLElement => element !== null)

    const observer = new IntersectionObserver(
      (records) => {
        for (const record of records) {
          if (record.isIntersecting) {
            setActiveId(record.target.id)
          }
        }
      },
      /*
       * `rootMargin` takes pixels and percentages only, so the nav's height
       * cannot come from `--nav-height` (4.5rem) and is written out instead.
       * The bottom margin closes off all but a band under the nav.
       */
      { rootMargin: '-96px 0px -70% 0px' }
    )

    for (const heading of headings) {
      observer.observe(heading)
    }

    return () => observer.disconnect()
  }, [entries])

  if (anchors.length < minimum) {
    return null
  }

  return (
    <nav aria-labelledby={labelId} {...stylex.props(styles.nav)}>
      <div {...stylex.props(styles.sticky)}>
        <p id={labelId} {...stylex.props(styles.label)}>
          {t('onThisPage')}
        </p>
        <TocList entries={entries} activeId={activeId} />
      </div>
    </nav>
  )
}
