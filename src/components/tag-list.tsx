import * as stylex from '@stylexjs/stylex'
import { Link } from '~/i18n/navigation'

import { color, font, motion, radius, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  list: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: space.x2,
    listStyle: 'none',
    margin: 0,
    padding: 0
  },
  tag: {
    display: 'inline-block',
    paddingBlock: space.x1,
    paddingInline: space.x3,
    borderRadius: radius.full,
    backgroundColor: { default: color.surfaceOverlay, ':hover': color.accentSurface },
    fontFamily: font.mono,
    fontSize: '11px',
    color: { default: color.textSecondary, ':hover': color.accent },
    transitionProperty: 'color, background-color',
    transitionDuration: motion.fast,
    transitionTimingFunction: motion.ease
  }
})

interface TagListProps {
  tags: string[]
  /** Where a tag links, given the tag. */
  hrefFor: (tag: string) => string
  /** Rendered before each tag, e.g. "#". */
  prefix?: string
}

/** Filter-linked tags, used on both index cards and detail headers. */
export function TagList({ tags, hrefFor, prefix = '' }: TagListProps) {
  if (tags.length === 0) return null

  return (
    <ul {...stylex.props(styles.list)}>
      {tags.map((tag) => (
        <li key={tag}>
          <Link href={hrefFor(tag)} {...stylex.props(styles.tag)}>
            {prefix}
            {tag}
          </Link>
        </li>
      ))}
    </ul>
  )
}
