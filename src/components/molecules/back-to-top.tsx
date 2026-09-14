'use client'

import { useEffect, useState } from 'react'

import * as stylex from '@stylexjs/stylex'
import { ArrowUpIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'

import styles from './back-to-top.styles'

function scrollToTop() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ behavior: reduced ? 'auto' : 'smooth', top: 0 })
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
      <ArrowUpIcon aria-hidden="true" {...stylex.props(styles.icon)} />
    </button>
  )
}
