import * as stylex from '@stylexjs/stylex'

import { media } from '~/styles/media.stylex'
import { color, font, fontSize, lineHeight, radius, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  actions: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: space.x3,
    marginTop: space.x6
  },
  body: {
    backgroundColor: color.bgSubtle,
    borderColor: color.border,
    borderRadius: radius.md,
    borderStyle: 'solid',
    borderWidth: '1px',
    color: color.fg,
    fontFamily: font.mono,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.relaxed,
    margin: 0,
    marginTop: space.x5,
    overflowX: 'auto',
    padding: space.x4,
    // The composed message keeps the author's line breaks and wraps the rest.
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.x5
  },
  link: {
    color: { ':hover': color.accentHover, default: color.accent },
    textDecorationLine: 'underline',
    textUnderlineOffset: '2px'
  },
  meta: {
    display: 'grid',
    columnGap: space.x4,
    gridTemplateColumns: 'max-content 1fr',
    margin: 0,
    marginTop: space.x5,
    rowGap: space.x2
  },
  metaLabel: {
    fontSize: fontSize.xs,
    alignSelf: 'center',
    color: color.fgSubtle
  },
  metaValue: {
    color: color.fg,
    alignSelf: 'center',
    fontSize: fontSize.sm,
    fontFamily: font.mono,
    margin: 0,
    minWidth: 0,
    overflowWrap: 'anywhere'
  },
  review: {
    backgroundColor: color.surface,
    borderColor: color.border,
    borderRadius: radius.lg,
    borderStyle: 'solid',
    borderWidth: '1px',
    outline: 'none',
    padding: { default: space.x8, [media.sm]: space.x5 }
  },
  reviewIntro: {
    color: color.fgMuted,
    lineHeight: lineHeight.relaxed,
    maxWidth: '58ch'
  },
  reviewTitle: {
    marginBottom: space.x2
  },
  row: {
    display: 'grid',
    gap: space.x5,
    gridTemplateColumns: { default: '1fr 1fr', [media.sm]: '1fr' }
  },
  status: {
    color: color.accent,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    marginTop: space.x3,
    minHeight: '1lh'
  },
  trailing: {
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    marginTop: space.x2
  },
  warning: {
    color: color.warning,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    marginTop: space.x4
  }
})

export default styles
