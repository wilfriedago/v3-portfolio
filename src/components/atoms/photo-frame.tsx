import * as stylex from '@stylexjs/stylex'

import { color, font, fontSize, letterSpacing, radius, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  dashed: {
    borderColor: color.borderStrong,
    borderRadius: radius.sm,
    borderStyle: 'dashed',
    borderWidth: '1px',
    inset: space.x3,
    pointerEvents: 'none',
    position: 'absolute'
  },
  empty: {
    backgroundImage: `linear-gradient(135deg, ${color.accentSurface} 0%, transparent 55%)`
  },
  frame: {
    aspectRatio: '4 / 5',
    backgroundColor: color.surface,
    borderColor: color.border,
    borderRadius: radius.lg,
    borderStyle: 'solid',
    borderWidth: '1px',
    margin: 0,
    maxWidth: '320px',
    overflow: 'hidden',
    position: 'relative',
    width: '100%'
  },
  image: {
    height: '100%',
    inset: 0,
    objectFit: 'cover',
    position: 'absolute',
    width: '100%'
  },
  placeholder: {
    alignItems: 'center',
    color: color.fgSubtle,
    display: 'flex',
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    inset: 0,
    justifyContent: 'center',
    letterSpacing: letterSpacing.wide,
    position: 'absolute'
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
  // Text, so it needs no `role="img"` or duplicate aria-label.
  return (
    <div {...stylex.props(styles.frame, styles.empty)}>
      <span {...stylex.props(styles.placeholder)}>{placeholder}</span>
      <span aria-hidden="true" {...stylex.props(styles.dashed)} />
    </div>
  )
}
