'use client'

import { useEffect, useState } from 'react'

import { Toggle } from '@base-ui/react/toggle'
import * as stylex from '@stylexjs/stylex'
import { MoonIcon, SunIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { applyTheme, currentTheme, hasExplicitChoice, type Theme } from '~/lib/theme'
import { icon } from '~/styles/icon'
import { color, font, fontSize, motion, radius, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  toggle: {
    alignItems: 'center',
    backgroundColor: { ':hover': color.surface, default: 'transparent' },
    borderColor: { ':hover': color.border, default: 'transparent' },
    borderRadius: radius.md,
    borderStyle: 'solid',
    borderWidth: '1px',
    color: { ':hover': color.fg, default: color.fgMuted },
    cursor: 'pointer',
    display: 'inline-flex',
    fontFamily: font.mono,
    fontSize: fontSize.sm,
    justifyContent: 'center',
    padding: space.x2,
    transitionDuration: motion.fast,
    transitionProperty: 'color, background-color, border-color',
    transitionTimingFunction: motion.ease
  }
})

/** Merges a stable class — the CSS icon swap needs one — with StyleX's. */
function iconProps(swapClass: string) {
  const props = stylex.props(icon.inline)
  return { ...props, className: [swapClass, props.className].filter(Boolean).join(' ') }
}

/**
 * Switches between the dark and light palettes.
 *
 * Which palette a visitor starts in is not decided here: the init script has
 * already stamped `data-theme` from their stored choice, or from the system
 * preference if they have never chosen. This only flips it, and remembers that
 * the flip was deliberate.
 *
 * Both icons are always rendered and CSS hides one (see `styles/theme.css`),
 * so the visible state comes from the same attribute the palette does and
 * cannot disagree with it on the first frame.
 */
export function ThemeToggle() {
  const t = useTranslations('nav'),
    // Read back what the init script stamped, so `aria-pressed` agrees with the
    // painted palette from the first client render rather than a pass later.
    // The server cannot know it and renders the default.
    [theme, setTheme] = useState<Theme>(() => (typeof document === 'undefined' ? 'dark' : currentTheme()))

  useEffect(() => {
    if (hasExplicitChoice()) {
      return undefined
    }

    // No choice made yet, so keep following the system if it changes mid-visit.
    const media = globalThis.matchMedia('(prefers-color-scheme: light)'),
      follow = (event: MediaQueryListEvent) => {
        const next: Theme = event.matches ? 'light' : 'dark'
        document.documentElement.dataset.theme = next
        setTheme(next)
      }

    media.addEventListener('change', follow)
    return () => media.removeEventListener('change', follow)
  }, [])

  return (
    <Toggle
      // The server cannot know the theme, so the first client render is allowed
      // to correct `aria-pressed` without React calling it a mismatch.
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
