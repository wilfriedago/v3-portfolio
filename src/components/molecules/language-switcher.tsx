'use client'

import { useTransition } from 'react'

import { useParams } from 'next/navigation'

import * as stylex from '@stylexjs/stylex'
import { useTranslations } from 'next-intl'

import { usePathname, useRouter } from '~/i18n/navigation'
import { localeNames, routing } from '~/i18n/routing'
import  { type Locale } from '~/i18n/routing'
import { color, font, fontSize, motion, radius, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  chevron: {
    color: color.fgSubtle,
    fontSize: fontSize.xs4,
    pointerEvents: 'none',
    position: 'absolute',
    right: space.x2
  },
  select: {
    appearance: 'none',
    backgroundColor: { ':hover': color.surface, default: 'transparent' },
    borderColor: { ':hover': color.border, default: 'transparent' },
    borderRadius: radius.md,
    borderStyle: 'solid',
    borderWidth: '1px',
    color: { ':hover': color.fg, default: color.fgMuted },
    cursor: 'inherit',
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    paddingBlock: space.x2,
    paddingInline: space.x3,
    paddingRight: space.x6,
    transitionDuration: motion.fast,
    transitionProperty: 'color, background-color, border-color',
    transitionTimingFunction: motion.ease
  },
  wrapper: { alignItems: 'center', display: 'inline-flex', position: 'relative' }
})

/**
 * Switches language while staying on the same page: `usePathname` from the
 * i18n navigation returns the path without its locale prefix, so the router can
 * re-render it under a different one.
 */
export function LanguageSwitcher() {
  const t = useTranslations('nav'),
    router = useRouter(),
    pathname = usePathname(),
    params = useParams(),
    [isPending, startTransition] = useTransition(),
    current = (params.locale as Locale | undefined) ?? routing.defaultLocale

  return (
    <span {...stylex.props(styles.wrapper)}>
      <select
        aria-label={t('language')}
        value={current}
        disabled={isPending}
        onChange={(event) => {
          const next = event.target.value as Locale
          startTransition(() => {
            // `usePathname` from the i18n navigation returns the resolved path
            // Without its locale prefix, so dynamic segments are already filled in.
            router.replace(pathname, { locale: next })
          })
        }}
        {...stylex.props(styles.select)}
      >
        {routing.locales.map((locale) => (
          <option key={locale} value={locale}>
            {localeNames[locale]}
          </option>
        ))}
      </select>
      <span aria-hidden="true" {...stylex.props(styles.chevron)}>
        ▾
      </span>
    </span>
  )
}
