'use client'

import { useEffect, useRef } from 'react'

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

/** A thin accent stroke across the top of the viewport that fills as you read. */
export function ReadingProgress() {
  const barRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const bar = barRef.current
    if (!bar) {
      return undefined
    }

    let raf = 0
    function update() {
      raf = 0
      const doc = document.documentElement
      const max = doc.scrollHeight - window.innerHeight
      const progress = max > 0 ? Math.min(window.scrollY / max, 1) : 0
      bar!.style.transform = `scaleX(${progress})`
    }
    function schedule() {
      if (!raf) {
        raf = window.requestAnimationFrame(update)
      }
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
    return () => {
      if (raf) {
        window.cancelAnimationFrame(raf)
      }
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])

  // Rendered in place rather than portaled: no ancestor establishes a
  // Containing block, so `position: fixed` resolves against the viewport and
  // The markup can be server-rendered.
  return (
    <div aria-hidden="true" {...stylex.props(styles.track)}>
      <div ref={barRef} {...stylex.props(styles.bar)} />
    </div>
  )
}
