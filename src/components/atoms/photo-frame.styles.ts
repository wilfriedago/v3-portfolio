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

export default styles
