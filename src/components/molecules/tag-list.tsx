import * as stylex from '@stylexjs/stylex'

import { Badge } from '~/components/atoms/badge'

import styles from './tag-list.styles'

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
