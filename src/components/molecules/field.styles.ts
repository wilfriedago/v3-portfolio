import * as stylex from '@stylexjs/stylex'

import { field, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  description: {
    color: field.descriptionFg,
    marginBlock: 0
  },
  error: {
    color: field.errorFg
  },
  label: {
    color: field.labelFg
  },
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: field.gap,
    // A field inside a grid column must be allowed to be narrower than its
    // widest child, or a long placeholder pushes the column open.
    minInlineSize: 0
  },
  /** Keeps the error clear of the control without moving it when it appears. */
  spacedError: {
    marginTop: space.x1
  }
})

export default styles
