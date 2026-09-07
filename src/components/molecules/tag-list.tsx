import * as stylex from '@stylexjs/stylex'

import { Badge } from '~/components/atoms/badge'

import { space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  list: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: space.x2,
    listStyle: 'none',
    margin: 0,
    padding: 0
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
  if (tags.length === 0) {
    return null
  }

  return (
    <ul {...stylex.props(styles.list)}>
      {tags.map((tag) => (
        <li key={tag}>
          <Badge href={hrefFor(tag)}>
            {prefix}
            {tag}
          </Badge>
        </li>
      ))}
    </ul>
  )
}
