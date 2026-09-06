'use client'

import * as stylex from '@stylexjs/stylex'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'

import { media } from '~/styles/media.stylex'
import { color, motion, radius, shadow, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  button: {
    position: 'fixed',
    right: { default: space.x8, [media.sm]: space.x4 },
    bottom: { default: space.x8, [media.sm]: space.x4 },
    zIndex: 200,
    width: '44px',
    height: '44px',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: { default: color.border, ':hover': color.accentBorder },
    backgroundColor: { default: color.surfaceRaised, ':hover': color.surfaceOverlay },
    color: { default: color.textSecondary, ':hover': color.accent },
    boxShadow: shadow.md,
    transitionProperty: 'opacity, transform, background-color, border-color, color',
    transitionDuration: motion.base,
    transitionTimingFunction: motion.ease
  },
  // Hidden until scrolled; never intercepts clicks while invisible.
  hidden: {
    opacity: 0,
    transform: { default: 'translateY(10px)', [media.reducedMotion]: 'none' },
    pointerEvents: 'none'
  },
  visible: {
    opacity: 1,
    transform: 'none',
    pointerEvents: 'auto'
  },
  icon: {
    width: '18px',
    height: '18px',
    stroke: 'currentColor',
    fill: 'none',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round'
  }
})

function scrollToTop() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
}

/** Fades in once the page is scrolled past roughly one viewport. */
export function BackToTop() {
  const t = useTranslations('common')
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    function onScroll() {
      setVisible(window.scrollY > 480)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label={t('backToTop')}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      {...stylex.props(styles.button, visible ? styles.visible : styles.hidden)}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" {...stylex.props(styles.icon)}>
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  )
}
