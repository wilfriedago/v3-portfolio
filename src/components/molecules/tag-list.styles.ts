import * as stylex from '@stylexjs/stylex'

import { space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  list: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: space.x2,
    listStyle: 'none',
    margin: 0,
    padding: 0
  }
})

export default styles
