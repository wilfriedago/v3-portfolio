import * as stylex from '@stylexjs/stylex'

import { input, lineHeight } from '~/styles/tokens.stylex'

const styles = stylex.create({
  textarea: {
    lineHeight: lineHeight.relaxed,
    paddingBlock: input.paddingBlock,
    // Only the block axis: horizontal resizing would break the grid the
    // fields are laid out on.
    resize: 'vertical'
  }
})

export default styles
