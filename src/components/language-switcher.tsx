'use client'

import * as stylex from '@stylexjs/stylex'
import { useTranslations } from 'next-intl'
import { useParams } from 'next/navigation'
import { useTransition } from 'react'

import { usePathname, useRouter } from '~/i18n/navigation'
import { localeNames, routing, type Locale } from '~/i18n/routing'
import { color, font, fontSize, motion, radius, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  wrapper: { position: 'relative', display: 'inline-flex', alignItems: 'center' },
  select: {
    appearance: 'none',
    paddingBlock: space.x2,
    paddingInline: space.x3,
    paddingRight: space.x6,
    borderRadius: radius.md,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: { default: 'transparent', ':hover': color.border },
    backgroundColor: { default: 'transparent', ':hover': color.surface },
    color: { default: color.textSecondary, ':hover': color.text },
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    cursor: 'inherit',
    transitionProperty: 'color, background-color, border-color',
    transitionDuration: motion.fast,
    transitionTimingFunction: motion.ease
  },
  chevron: {
    position: 'absolute',
    right: space.x2,
    fontSize: '9px',
    color: color.textTertiary,
    pointerEvents: 'none'
  }
})

/**
 * Switches language while staying on the same page: `usePathname` from the
 * i18n navigation returns the path without its locale prefix, so the router can
 * re-render it under a different one.
 */
export function LanguageSwitcher() {
  const t = useTranslations('nav')
  const router = useRouter()
  const pathname = usePathname()
  const params = useParams()
  const [isPending, startTransition] = useTransition()

  const current = (params.locale as Locale | undefined) ?? routing.defaultLocale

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
            // without its locale prefix, so dynamic segments are already filled in.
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
