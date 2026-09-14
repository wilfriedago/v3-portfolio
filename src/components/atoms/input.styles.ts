import * as stylex from '@stylexjs/stylex'

import { input } from '~/styles/tokens.stylex'

const styles = stylex.create({
  input: {
    // A one-liner is a fixed row, so it lines up with a button beside it.
    blockSize: input.height
  }
})

export default styles
