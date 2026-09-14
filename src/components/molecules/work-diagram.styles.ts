import * as stylex from '@stylexjs/stylex'

import { color, font, fontSize, radius, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  caption: {
    borderColor: color.border,
    borderRadius: radius.sm,
    borderStyle: 'dashed',
    borderWidth: '1px',
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs4,
    marginTop: space.x1,
    paddingBlock: space.x2,
    paddingInline: space.x3,
    textAlign: 'center'
  },
  diagram: {
    alignItems: 'center',
    display: 'flex',
    flexDirection: 'column',
    gap: space.x3,
    width: '100%'
  },
  flow: {
    alignItems: 'center',
    display: 'flex',
    flexWrap: 'wrap',
    fontFamily: font.mono,
    fontSize: fontSize.xs3,
    gap: space.x2,
    justifyContent: 'center'
  },
  node: {
    backgroundColor: color.accentSurface,
    borderColor: color.accentBorder,
    borderRadius: radius.sm,
    borderStyle: 'solid',
    borderWidth: '1px',
    color: color.accent,
    paddingBlock: space.x1,
    paddingInline: space.x2,
    whiteSpace: 'nowrap'
  },
  separator: {
    color: color.fgSubtle
  }
})

export default styles
