import * as stylex from '@stylexjs/stylex'

import styles from './photo-frame.styles'

interface PhotoFrameProps {
  src?: string
  alt?: string
  width?: number
  height?: number
  placeholder?: string
}

export function PhotoFrame({
  src,
  alt,
  width = 1080,
  height = 1080,
  placeholder = 'your photo here'
}: PhotoFrameProps) {
  if (src) {
    return (
      <figure {...stylex.props(styles.frame)}>
        <img
          src={src}
          alt={alt ?? ''}
          width={width}
          height={height}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          {...stylex.props(styles.image)}
        />
      </figure>
    )
  }

  // With no `src` this is an empty slot, not an image: the label is visible
  // Text, so it needs no `role="img"` or duplicate aria-label.
  return (
    <div {...stylex.props(styles.frame, styles.empty)}>
      <span {...stylex.props(styles.placeholder)}>{placeholder}</span>
      <span aria-hidden="true" {...stylex.props(styles.dashed)} />
    </div>
  )
}
