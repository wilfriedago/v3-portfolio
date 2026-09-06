import * as stylex from '@stylexjs/stylex'

import { color, font, fontSize, letterSpacing, radius, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  frame: {
    position: 'relative',
    width: '100%',
    maxWidth: '320px',
    aspectRatio: '4 / 5',
    margin: 0,
    overflow: 'hidden',
    backgroundColor: color.surface,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: color.border,
    borderRadius: radius.lg
  },
  empty: {
    backgroundImage: `linear-gradient(135deg, ${color.accentSurface} 0%, transparent 55%)`
  },
  placeholder: {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: color.textTertiary,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    letterSpacing: letterSpacing.wide
  },
  dashed: {
    position: 'absolute',
    inset: space.x3,
    borderWidth: '1px',
    borderStyle: 'dashed',
    borderColor: color.borderStrong,
    borderRadius: radius.sm,
    pointerEvents: 'none'
  },
  image: {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover'
  }
})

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
  // text, so it needs no `role="img"` or duplicate aria-label.
  return (
    <div {...stylex.props(styles.frame, styles.empty)}>
      <span {...stylex.props(styles.placeholder)}>{placeholder}</span>
      <span aria-hidden="true" {...stylex.props(styles.dashed)} />
    </div>
  )
}
