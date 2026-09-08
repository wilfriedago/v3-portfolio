'use client'

import { useEffect, useRef } from 'react'

import * as stylex from '@stylexjs/stylex'

import { layer } from '~/styles/layers.stylex'
import { color, motion } from '~/styles/tokens.stylex'

const styles = stylex.create({
  bracket: {
    borderColor: color.fgMuted,
    borderStyle: 'solid',
    borderWidth: 0,
    inset: 0,
    position: 'absolute',
    transitionDuration: motion.fast,
    transitionProperty: 'border-color',
    transitionTimingFunction: motion.ease
  },
  corner: {
    height: '11px',
    left: 0,
    opacity: 0,
    pointerEvents: 'none',
    position: 'fixed',
    top: 0,
    transitionDuration: motion.base,
    transitionProperty: 'opacity',
    transitionTimingFunction: motion.ease,
    // Pinned out of the page snapshot; see view-transitions.css. The name has
    // to be unique per element, so each corner carries its own below and they
    // share this class for the CSS to freeze all four in one rule.
    viewTransitionClass: 'persistent-cursor-corner',
    width: '11px',
    willChange: 'transform',
    zIndex: layer.cursor
  },
  cornerNe: { viewTransitionName: 'persistent-cursor-ne' },
  cornerNw: { viewTransitionName: 'persistent-cursor-nw' },
  cornerSe: { viewTransitionName: 'persistent-cursor-se' },
  cornerSw: { viewTransitionName: 'persistent-cursor-sw' },
  dot: {
    backgroundColor: color.accent,
    borderRadius: '999px',
    height: '4px',
    left: 0,
    opacity: 0,
    pointerEvents: 'none',
    position: 'fixed',
    top: 0,
    transitionDuration: motion.fast,
    transitionProperty: 'opacity',
    transitionTimingFunction: motion.ease,
    // Pinned out of the page snapshot; see view-transitions.css.
    viewTransitionName: 'persistent-cursor-dot',
    width: '4px',
    willChange: 'transform',
    zIndex: layer.cursor
  },
  ne: { borderRightWidth: '1.5px', borderTopWidth: '1.5px' },
  nw: { borderLeftWidth: '1.5px', borderTopWidth: '1.5px' },
  se: { borderBottomWidth: '1.5px', borderRightWidth: '1.5px' },
  sw: { borderBottomWidth: '1.5px', borderLeftWidth: '1.5px' }
})
const MARK = 11 // Corner bracket size; must match the CSS above
const REST = 13 // Half-size of the frame when not framing anything

/**
 * Registration-mark cursor. The pointer is a fine dot inside four corner
 * brackets that breathe at rest and spring out to frame whatever interactive
 * element is under the cursor.
 *
 * Falls back to the native pointer for touch input and reduced motion, and
 * hides the native cursor only once it has taken over (see `global.css`).
 */
export function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null)
  const nwRef = useRef<HTMLDivElement>(null)
  const neRef = useRef<HTMLDivElement>(null)
  const swRef = useRef<HTMLDivElement>(null)
  const seRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Destructured rather than indexed so each stays non-null inside the loop.
    const dot = dotRef.current
    const nw = nwRef.current
    const ne = neRef.current
    const sw = swRef.current
    const se = seRef.current
    if (!dot || !nw || !ne || !sw || !se) {
      return undefined
    }
    const corners = [nw, ne, sw, se]
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const coarsePointer = window.matchMedia('(pointer: coarse)')
    if (reducedMotion.matches || coarsePointer.matches) {
      return undefined
    }

    document.documentElement.dataset.customCursor = 'on'

    let pointerX = window.innerWidth / 2
    let pointerY = window.innerHeight * 0.3
    let target: Element | null = null
    let visible = false
    let cx = pointerX
    let cy = pointerY
    let halfWidth = REST
    let halfHeight = REST
    let pulse = 0
    let lastTime = performance.now()
    let raf = 0

    const frame = (now: number): void => {
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now

      const element = target instanceof Element && target.isConnected ? target : null
      const interactive = element?.closest<HTMLElement>(
        'a, button, input, textarea, select, summary, [role="button"], [role="menuitem"]'
      )
      // Over running text the frame recedes so it never fights the reading.
      const overProse = !interactive && Boolean(element?.closest('p, li, blockquote, pre'))

      let tx = pointerX
      let ty = pointerY
      let targetHalfWidth = REST + Math.sin(now / 900) * 1.2
      let targetHalfHeight = targetHalfWidth

      if (interactive) {
        const rect = interactive.getBoundingClientRect()
        tx = rect.left + rect.width / 2
        ty = rect.top + rect.height / 2
        targetHalfWidth = rect.width / 2 + 7
        targetHalfHeight = rect.height / 2 + 7
      }

      pulse = Math.max(0, pulse - dt * 6)
      const shrink = pulse * 4
      const ease = 1 - Math.exp(-(interactive ? 14 : 20) * dt)
      cx += (tx - cx) * ease
      cy += (ty - cy) * ease
      halfWidth += (targetHalfWidth - shrink - halfWidth) * ease
      halfHeight += (targetHalfHeight - shrink - halfHeight) * ease

      nw.style.transform = `translate3d(${cx - halfWidth}px, ${cy - halfHeight}px, 0)`
      ne.style.transform = `translate3d(${cx + halfWidth - MARK}px, ${cy - halfHeight}px, 0)`
      sw.style.transform = `translate3d(${cx - halfWidth}px, ${cy + halfHeight - MARK}px, 0)`
      se.style.transform = `translate3d(${cx + halfWidth - MARK}px, ${cy + halfHeight - MARK}px, 0)`

      const opacity = !visible ? '0' : overProse ? '0.2' : '1'
      const borderColor = interactive ? 'var(--color-accent)' : 'var(--color-text-secondary)'
      for (const mark of corners) {
        mark.style.opacity = opacity
        const bracket = mark.firstElementChild
        if (bracket instanceof HTMLElement) {
          bracket.style.borderColor = borderColor
        }
      }

      dot.style.transform = `translate3d(${pointerX - 2}px, ${pointerY - 2}px, 0)`
      dot.style.opacity = visible ? '1' : '0'

      raf = window.requestAnimationFrame(frame)
    }

    function handlePointerMove(event: PointerEvent) {
      if (event.pointerType !== 'mouse') {
        return
      }
      pointerX = event.clientX
      pointerY = event.clientY
      target = event.target instanceof Element ? event.target : null
      visible = true
    }

    function handlePointerDown(event: PointerEvent) {
      if (event.pointerType === 'mouse') {
        pulse = 1
      }
    }

    function hide() {
      visible = false
    }

    function handleScroll() {
      // The element under a stationary pointer changes as the page scrolls.
      target = document.elementFromPoint(pointerX, pointerY)
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('pointerdown', handlePointerDown, { passive: true })
    window.addEventListener('pointerleave', hide)
    window.addEventListener('blur', hide)
    window.addEventListener('scroll', handleScroll, { passive: true })
    raf = window.requestAnimationFrame(frame)

    return () => {
      delete document.documentElement.dataset.customCursor
      if (raf) {
        window.cancelAnimationFrame(raf)
      }
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('pointerleave', hide)
      window.removeEventListener('blur', hide)
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  return (
    <div aria-hidden="true">
      <div ref={nwRef} {...stylex.props(styles.corner, styles.cornerNw)}>
        <span {...stylex.props(styles.bracket, styles.nw)} />
      </div>
      <div ref={neRef} {...stylex.props(styles.corner, styles.cornerNe)}>
        <span {...stylex.props(styles.bracket, styles.ne)} />
      </div>
      <div ref={swRef} {...stylex.props(styles.corner, styles.cornerSw)}>
        <span {...stylex.props(styles.bracket, styles.sw)} />
      </div>
      <div ref={seRef} {...stylex.props(styles.corner, styles.cornerSe)}>
        <span {...stylex.props(styles.bracket, styles.se)} />
      </div>
      <div ref={dotRef} {...stylex.props(styles.dot)} />
    </div>
  )
}
