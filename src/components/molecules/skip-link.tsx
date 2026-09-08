import * as stylex from '@stylexjs/stylex'
import { useTranslations } from 'next-intl'

import { layer } from '~/styles/layers.stylex'
import { color, font, fontSize, motion, radius, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  skipLink: {
    backgroundColor: color.accent,
    borderRadius: radius.sm,
    color: color.fgOnAccent,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    left: space.x4,
    paddingBlock: space.x3,
    paddingInline: space.x4,
    position: 'fixed',
    top: { ':focus': space.x4, default: '-100px' },
    transitionDuration: motion.base,
    transitionProperty: 'top',
    transitionTimingFunction: motion.ease,
    zIndex: layer.skipLink
  }
})

export function SkipLink() {
  const t = useTranslations('nav')

  return (
    <a href="#main" {...stylex.props(styles.skipLink)}>
      {t('skipToContent')}
    </a>
  )
}
