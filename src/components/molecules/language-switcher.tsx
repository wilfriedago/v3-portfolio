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
import { layer } from '~/styles/layers.stylex'
import { color, font, fontSize, motion, radius, shadow, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  chevron: {
    color: color.fgSubtle
  },
  indicator: {
    // Holds the checkmark's column whether or not this item is the selected
    // one, so labels line up down the list.
    alignItems: 'center',
    color: color.accent,
    display: 'inline-flex',
    inlineSize: fontSize.xs,
    justifyContent: 'center'
  },
  item: {
    alignItems: 'center',
    borderRadius: radius.md,
    color: color.fgMuted,
    cursor: 'default',
    display: 'flex',
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    gap: space.x2,
    paddingBlock: space.x2,
    paddingInline: space.x3,
    userSelect: 'none'
  },
  /* Base UI highlights with the pointer *and* the keyboard, so this cannot be
     a `:hover` rule — it comes from the item's own state instead. */
  itemHighlighted: {
    backgroundColor: color.surfaceOverlay,
    color: color.fg
  },
  itemSelected: {
    color: color.accent
  },
  popup: {
    backgroundColor: color.surfaceRaised,
    borderColor: color.border,
    borderRadius: radius.lg,
    borderStyle: 'solid',
    borderWidth: '1px',
    boxShadow: shadow.lg,
    minInlineSize: '140px',
    outline: 'none',
    padding: space.x2
  },
  positioner: {
    // The popup is portalled to the end of the body, so it sits outside the
    // nav's stacking context and has to out-rank the bar it drops out of
    // (`nav.tsx` names itself 500). The positioner is the element that carries
    // the fixed position, so the ranking belongs here rather than on the popup.
    zIndex: layer.popover
  },
  trigger: {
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
    fontSize: fontSize.xs,
    gap: space.x2,
    paddingBlock: space.x2,
    paddingInline: space.x3,
    transitionDuration: motion.fast,
    transitionProperty: 'color, background-color, border-color',
    transitionTimingFunction: motion.ease
  }
})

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
