import * as stylex from '@stylexjs/stylex'

import { space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  bar: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: space.x2
  }
})

export default styles
