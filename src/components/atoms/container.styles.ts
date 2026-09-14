import * as stylex from '@stylexjs/stylex'

import { layout, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  container: {
    marginInline: 'auto',
    maxWidth: layout.maxWidth,
    paddingInline: layout.gutter,
    width: '100%'
  },
  flush: {
    paddingInline: space.none
  },
  narrow: {
    maxWidth: layout.proseWidth
  }
})

export default styles
