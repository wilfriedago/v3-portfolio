import * as stylex from '@stylexjs/stylex'

import { media } from '~/styles/media.stylex'
import { color, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  children: {
    marginTop: space.x8
  },
  eyebrow: {
    color: color.accent,
    marginBottom: space.x4
  },
  header: {
    marginBottom: { default: space.x16, [media.md]: space.x12 }
  },
  intro: {
    color: color.fgMuted,
    maxWidth: '75ch'
  },
  title: {
    color: color.fg,
    marginBottom: space.x5
  }
})

export default styles
