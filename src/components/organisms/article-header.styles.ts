import * as stylex from '@stylexjs/stylex'

import { media } from '~/styles/media.stylex'
import { color, radius, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  description: {
    color: color.fgMuted,
    maxWidth: '62ch'
  },
  diagram: {
    backgroundColor: color.bgSubtle,
    borderColor: color.border,
    borderRadius: radius.lg,
    borderStyle: 'solid',
    borderWidth: '1px',
    marginTop: space.x8,
    padding: space.x6
  },
  eyebrow: {
    color: color.accent,
    marginBottom: space.x4
  },
  header: {
    borderBottomColor: color.border,
    borderBottomStyle: 'solid',
    borderBottomWidth: '1px',
    marginBottom: space.x12,
    paddingBottom: space.x8
  },
  meta: {
    alignItems: { default: 'center', [media.md]: 'flex-start' },
    display: 'flex',
    flexDirection: { default: 'row', [media.md]: 'column' },
    gap: space.x5,
    justifyContent: 'space-between',
    marginTop: space.x8
  },
  stat: {
    marginTop: space.x8
  },
  title: {
    color: color.fg,
    marginBottom: space.x5
  }
})

export default styles
