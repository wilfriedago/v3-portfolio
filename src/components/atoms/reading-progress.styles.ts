import * as stylex from '@stylexjs/stylex'

import { layer } from '~/styles/layers.stylex'
import { color } from '~/styles/tokens.stylex'

const styles = stylex.create({
  bar: {
    backgroundImage: `linear-gradient(90deg, ${color.accentDim}, ${color.accent})`,
    borderEndEndRadius: '2px',
    borderStartEndRadius: '2px',
    height: '100%',
    transform: 'scaleX(0)',
    transformOrigin: 'left',
    willChange: 'transform'
  },
  track: {
    height: '2px',
    left: 0,
    pointerEvents: 'none',
    position: 'fixed',
    right: 0,
    // Pinned out of the page snapshot; see view-transitions.css.
    viewTransitionName: 'persistent-reading-progress',
    top: 0,
    zIndex: layer.readingProgress
  }
})

export default styles
