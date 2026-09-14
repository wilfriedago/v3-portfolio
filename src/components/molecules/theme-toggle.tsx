'use client'

import { useEffect, useLayoutEffect, useState } from 'react'

import { Toggle } from '@base-ui/react/toggle'
import * as stylex from '@stylexjs/stylex'
import { MoonIcon, SunIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { applyTheme, hasExplicitChoice, resolveTheme, type Theme } from '~/lib/theme'
import { icon } from '~/styles/icon'

import styles from './theme-toggle.styles'

/** Merges a stable class — the CSS icon swap needs one — with StyleX's. */
function iconProps(swapClass: string) {
  const props = stylex.props(icon.inline)
  return { ...props, className: [swapClass, props.className].filter(Boolean).join(' ') }
}

/**
 * Switches between the dark and light palettes.
 *
 * Which palette a visitor starts in is not decided here. The stylesheet follows
 * the system by default, and the init script overrides that with `data-theme`
 * when they have chosen before. This only makes a choice, and records that it
 * was one.
 *
 * Both icons are always rendered and CSS hides one (see `styles/theme.css`) on
 * the same two signals the palette itself resolves on, so the glyph cannot
 * disagree with the colours on the first frame.
 */
export function ThemeToggle() {
  const t = useTranslations('nav')
  // Resolve the painted theme the way the stylesheet does, so `aria-pressed`
  // agrees with it from the first client render rather than a pass later. This
  // is the one thing CSS cannot hand over: it picks a palette without naming
  // the choice. The server cannot know it and renders the default.
  const [theme, setTheme] = useState<Theme>(() => (typeof document === 'undefined' ? 'dark' : resolveTheme()))

  // Keeps `<html>` in step with the state, and with what the attribute means:
  // present only when the visitor has chosen. While they have not, the document
  // stays unstamped and the stylesheet follows the system on its own.
  //
  // Mostly a no-op — `applyTheme` already stamps on a click. It earns its keep
  // in development, where Strict Mode's remount resets `<html>` to the
  // attributes React manages from JSX and so drops the one the init script
  // stamped.
  useLayoutEffect(() => {
    if (hasExplicitChoice()) {
      document.documentElement.dataset.theme = theme
    } else {
      delete document.documentElement.dataset.theme
    }
  }, [theme])

  useEffect(() => {
    if (hasExplicitChoice()) {
      return undefined
    }

    // No choice made yet. The palette and the icon already follow the system on
    // their own; this keeps `aria-pressed` with them when it changes mid-visit.
    const media = globalThis.matchMedia('(prefers-color-scheme: light)')
    const follow = (event: MediaQueryListEvent) => setTheme(event.matches ? 'light' : 'dark')

    media.addEventListener('change', follow)
    return () => media.removeEventListener('change', follow)
  }, [])

  return (
    <Toggle
      suppressHydrationWarning
      aria-label={t('lightMode')}
      pressed={theme === 'light'}
      onPressedChange={(pressed) => {
        const next: Theme = pressed ? 'light' : 'dark'
        applyTheme(next)
        setTheme(next)
      }}
      {...stylex.props(styles.toggle)}
    >
      <MoonIcon aria-hidden="true" {...iconProps('theme-toggle-moon')} />
      <SunIcon aria-hidden="true" {...iconProps('theme-toggle-sun')} />
    </Toggle>
  )
}
