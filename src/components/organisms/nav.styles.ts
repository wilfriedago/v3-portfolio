import * as stylex from '@stylexjs/stylex'

import { layer } from '~/styles/layers.stylex'
import { media } from '~/styles/media.stylex'
import { color, font, fontSize, layout, letterSpacing, motion, radius, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  active: {
    color: color.accent
  },
  inner: {
    alignItems: 'center',
    display: 'flex',
    gap: space.x6,
    height: '100%',
    justifyContent: 'space-between',
    marginInline: 'auto',
    maxWidth: layout.maxWidth,
    paddingInline: layout.gutter
  },
  link: {
    alignItems: 'center',
    backgroundColor: { ':hover': color.surface, default: 'transparent' },
    borderRadius: radius.md,
    color: { ':hover': color.fg, default: color.fgMuted },
    display: 'inline-flex',
    fontFamily: font.mono,
    fontSize: { default: fontSize.sm, [media.md]: fontSize.xs },
    gap: space.x1,
    paddingBlock: space.x2,
    paddingInline: { default: space.x3, [media.md]: space.x2 },
    position: 'relative',
    transitionDuration: motion.fast,
    transitionProperty: 'color, background-color',
    transitionTimingFunction: motion.ease
  },
  links: {
    alignItems: 'center',
    display: 'flex',
    gap: { default: space.x1, [media.md]: space.none },
    listStyle: 'none',
    margin: 0,
    padding: 0
  },
  logo: {
    alignItems: 'center',
    color: { ':hover': color.accent, default: color.fg },
    display: 'inline-flex',
    fontFamily: font.display,
    fontSize: fontSize.lg,
    gap: space.x3,
    letterSpacing: letterSpacing.tight,
    transitionDuration: motion.fast,
    transitionProperty: 'color',
    transitionTimingFunction: motion.ease
  },
  logoText: {
    display: { default: 'inline', [media.sm]: 'none' }
  },
  nav: {
    backdropFilter: 'blur(12px) saturate(1.4)',
    backgroundColor: 'color-mix(in srgb, var(--color-bg) 82%, transparent)',
    borderBottomColor: color.border,
    borderBottomStyle: 'solid',
    borderBottomWidth: '1px',
    height: layout.navHeight,
    left: 0,
    position: 'fixed',
    right: 0,
    top: 0,
    // Lifts the bar out of the page snapshot so it stays put while pages
    // slide underneath; see view-transitions.css.
    viewTransitionName: 'persistent-nav',
    zIndex: layer.nav
  }
})

export default styles
