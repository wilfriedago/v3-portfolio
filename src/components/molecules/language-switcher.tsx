'use client'

import { useTransition } from 'react'

import { useParams } from 'next/navigation'

import { Select } from '@base-ui/react/select'
import * as stylex from '@stylexjs/stylex'
import { CheckIcon, ChevronDownIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { usePathname, useRouter } from '~/i18n/navigation'
import { localeNames, routing, type Locale } from '~/i18n/routing'
import { icon } from '~/styles/icon'

import styles from './language-switcher.styles'

/** Base UI takes `className` as a function of state; StyleX supplies the class. */
function itemClass(state: { highlighted: boolean; selected: boolean }): string | undefined {
  return stylex.props(styles.item, state.highlighted && styles.itemHighlighted, state.selected && styles.itemSelected)
    .className
}

/**
 * Switches language while staying on the same page: `usePathname` from the
 * i18n navigation returns the path without its locale prefix, so the router can
 * re-render it under a different one.
 *
 * A Base UI select rather than a native one: the popup can be styled to match
 * the nav's own menus, and the keyboard behaviour, typeahead and listbox
 * semantics come with the primitive instead of being approximated.
 */
export function LanguageSwitcher() {
  const t = useTranslations('nav')
  const router = useRouter()
  const pathname = usePathname()
  const { locale } = useParams<{ locale?: Locale | undefined }>()
  const [isPending, startTransition] = useTransition()
  const current = locale ?? routing.defaultLocale

  return (
    <Select.Root
      items={localeNames}
      value={current}
      disabled={isPending}
      onValueChange={(next: Locale | null) => {
        if (!next || next === current) {
          return
        }

        startTransition(() => {
          // `usePathname` from the i18n navigation returns the resolved path
          // without its locale prefix, so dynamic segments are already filled in.
          router.replace(pathname, { locale: next })
        })
      }}
    >
      <Select.Trigger aria-label={t('language')} {...stylex.props(styles.trigger)}>
        <Select.Value />
        <Select.Icon {...stylex.props(styles.chevron)}>
          <ChevronDownIcon {...stylex.props(icon.inline)} />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        {/* Sits below the trigger rather than over it, like the nav's dropdown. */}
        <Select.Positioner
          side="bottom"
          align="end"
          sideOffset={8}
          alignItemWithTrigger={false}
          {...stylex.props(styles.positioner)}
        >
          <Select.Popup {...stylex.props(styles.popup)}>
            {routing.locales.map((lang) => (
              <Select.Item key={lang} value={lang} className={itemClass}>
                <Select.ItemIndicator {...stylex.props(styles.indicator)}>
                  <CheckIcon {...stylex.props(icon.inline)} />
                </Select.ItemIndicator>
                <Select.ItemText>{localeNames[lang]}</Select.ItemText>
              </Select.Item>
            ))}
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  )
}
