import * as stylex from '@stylexjs/stylex'

import { color, font, fontSize, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  label: {
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs
  },
  number: {
    color: color.accent,
    fontFamily: font.display,
    fontSize: fontSize.xl3
  },
  stat: {
    alignItems: 'baseline',
    display: 'flex',
    gap: space.x3
  }
})

export default styles
