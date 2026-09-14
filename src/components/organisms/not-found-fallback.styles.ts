import * as stylex from '@stylexjs/stylex'

import { color, font, fontSize, fontWeight, letterSpacing, lineHeight, motion, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  actions: { display: 'flex', flexWrap: 'wrap', gap: space.x8 },
  code: {
    color: color.surfaceOverlay,
    fontFamily: font.mono,
    fontSize: 'clamp(64px, 14vw, 140px)',
    lineHeight: lineHeight.tight,
    marginBottom: space.x6
  },
  eyebrow: {
    color: color.accent,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    letterSpacing: letterSpacing.wider,
    marginBottom: space.x4,
    textTransform: 'uppercase'
  },
  link: {
    alignItems: 'center',
    color: { ':hover': color.accent, default: color.fgMuted },
    display: 'inline-flex',
    fontFamily: font.mono,
    fontSize: fontSize.sm,
    gap: space.x2,
    // A pointer target has to clear 24px; the text alone sits under it.
    minHeight: '24px',
    transitionDuration: motion.fast,
    transitionProperty: 'color',
    transitionTimingFunction: motion.ease
  },
  page: { paddingBlock: space.x32 },
  subtitle: { color: color.fgMuted, fontSize: fontSize.lg, marginBottom: space.x10, maxWidth: '52ch' },
  title: {
    color: color.fg,
    fontFamily: font.display,
    fontSize: 'clamp(32px, 6vw, 52px)',
    fontWeight: fontWeight.regular,
    letterSpacing: letterSpacing.tighter,
    lineHeight: lineHeight.tight,
    marginBottom: space.x5
  }
})

export default styles
