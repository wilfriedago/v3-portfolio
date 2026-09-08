import { type MouseEventHandler, type ReactNode } from 'react'

import { Button as BaseButton } from '@base-ui/react/button'
import * as stylex from '@stylexjs/stylex'

import { Link } from '~/i18n/navigation'
import { button, motion } from '~/styles/tokens.stylex'

const styles = stylex.create({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: button.gap,
    borderRadius: button.radius,
    borderWidth: button.borderWidth,
    borderStyle: 'solid',
    fontFamily: button.fontFamily,
    fontSize: button.fontSize,
    whiteSpace: 'nowrap',
    textDecoration: 'none',
    cursor: 'pointer',
    transitionProperty: 'color, background-color, border-color, transform',
    transitionDuration: motion.fast,
    transitionTimingFunction: motion.ease,
    // Pressing gives a little; hovering does not move the target under the
    // Cursor, which would make a row of buttons feel unstable.
    transform: { ':active': 'translateY(1px)', default: 'none' }
  },

  // ---- Sizes ----
  sm: { fontSize: button.fontSizeSm, height: button.heightSm, paddingInline: button.paddingInlineSm },
  md: { height: button.heightMd, paddingInline: button.paddingInlineMd },
  lg: { height: button.heightLg, paddingInline: button.paddingInlineLg },

  // ---- Variants ----
  primary: {
    backgroundColor: { ':hover': button.primaryBgHover, default: button.primaryBg },
    borderColor: { ':hover': button.primaryBorderHover, default: button.primaryBorder },
    color: button.primaryFg
  },
  secondary: {
    backgroundColor: { ':hover': button.secondaryBgHover, default: button.secondaryBg },
    borderColor: { ':hover': button.secondaryBorderHover, default: button.secondaryBorder },
    color: button.secondaryFg
  },
  outline: {
    backgroundColor: { ':hover': button.outlineBgHover, default: button.outlineBg },
    borderColor: { ':hover': button.outlineBorderHover, default: button.outlineBorder },
    color: button.outlineFg
  },
  ghost: {
    backgroundColor: { ':hover': button.ghostBgHover, default: button.ghostBg },
    borderColor: button.ghostBorder,
    color: { ':hover': button.ghostFgHover, default: button.ghostFg }
  },

  fullWidth: { width: '100%' },

  disabled: {
    // `:disabled` never matches an anchor, so the state is styled from the class
    // And announced with aria-disabled.
    opacity: 'var(--disabled-opacity)',
    cursor: 'not-allowed',
    pointerEvents: 'none'
  }
})

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost'
export type ButtonSize = 'sm' | 'md' | 'lg'

interface BaseProps {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
  disabled?: boolean
  children: ReactNode
  /** Accessible name, when the visible label is not enough on its own. */
  label?: string
  /** Extra StyleX styles, merged after the variant so they win. */
  sx?: stylex.StyleXStyles
}

interface ActionProps extends BaseProps {
  href?: never
  onClick?: MouseEventHandler<HTMLButtonElement>
  type?: 'button' | 'submit' | 'reset'
}

interface LinkProps extends BaseProps {
  href: string
  /** External destination: opens in a new tab and skips the locale router. */
  external?: boolean
  /**
   * Marks this as the active choice — the current page, or the applied filter.
   * Emits `aria-current`, which is how a screen reader distinguishes the
   * selected chip from the rest when colour alone carries the meaning.
   */
  current?: boolean
  onClick?: never
  type?: never
}

export type ButtonProps = ActionProps | LinkProps

/**
 * The one button in the system.
 *
 * Renders a `button`, a locale-aware `Link`, or a plain anchor depending on the
 * props, so a call to action looks the same whether it navigates or acts. Every
 * colour, height, padding and radius comes from the `button` component tokens —
 * no variant hard-codes a value.
 *
 * The acting branch is Base UI's `Button`, which owns the disabled semantics
 * (it drops interaction handlers rather than relying on the attribute alone)
 * and can be composed through `render`. The navigating branches stay a real
 * anchor on purpose: Base UI's button applied to a link adds button semantics
 * — `role="button"` among them — and a link announced as a button loses what
 * makes it a link, from how a screen reader reads it to opening in a new tab.
 *
 * The prop surface is deliberately narrow rather than a DOM passthrough: widen
 * it when something concrete needs it.
 */
export function Button(props: ButtonProps) {
  const { variant = 'primary', size = 'md', fullWidth = false, disabled = false, children, label, sx } = props
  const applied = stylex.props(
    styles.base,
    styles[size],
    styles[variant],
    fullWidth && styles.fullWidth,
    disabled && styles.disabled,
    sx
  )

  if (props.href !== undefined) {
    const shared = {
      'aria-current': props.current ? ('true' as const) : undefined,
      'aria-disabled': disabled || undefined,
      'aria-label': label,
      ...applied
    }

    // `mailto:` and `tel:` are handed to the OS rather than navigated to: a new
    // tab would be left behind empty, and the locale router has no prefix to add.
    const handoff = props.href.startsWith('mailto:') || props.href.startsWith('tel:')

    if (handoff) {
      return (
        <a href={props.href} {...shared}>
          {children}
        </a>
      )
    }

    return props.external ? (
      <a href={props.href} target="_blank" rel="noreferrer" {...shared}>
        {children}
      </a>
    ) : (
      <Link href={props.href} {...shared}>
        {children}
      </Link>
    )
  }

  return (
    <BaseButton
      type={props.type ?? 'button'}
      onClick={props.onClick}
      disabled={disabled}
      aria-label={label}
      {...applied}
    >
      {children}
    </BaseButton>
  )
}
