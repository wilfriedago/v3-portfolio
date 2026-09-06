import * as stylex from '@stylexjs/stylex'
import type { MouseEventHandler, ReactNode } from 'react'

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
    // cursor, which would make a row of buttons feel unstable.
    transform: { default: 'none', ':active': 'translateY(1px)' }
  },

  // ---- Sizes ----
  sm: { height: button.heightSm, paddingInline: button.paddingInlineSm, fontSize: button.fontSizeSm },
  md: { height: button.heightMd, paddingInline: button.paddingInlineMd },
  lg: { height: button.heightLg, paddingInline: button.paddingInlineLg },

  // ---- Variants ----
  primary: {
    backgroundColor: { default: button.primaryBg, ':hover': button.primaryBgHover },
    borderColor: { default: button.primaryBorder, ':hover': button.primaryBorderHover },
    color: button.primaryFg
  },
  secondary: {
    backgroundColor: { default: button.secondaryBg, ':hover': button.secondaryBgHover },
    borderColor: { default: button.secondaryBorder, ':hover': button.secondaryBorderHover },
    color: button.secondaryFg
  },
  outline: {
    backgroundColor: { default: button.outlineBg, ':hover': button.outlineBgHover },
    borderColor: { default: button.outlineBorder, ':hover': button.outlineBorderHover },
    color: button.outlineFg
  },
  ghost: {
    backgroundColor: { default: button.ghostBg, ':hover': button.ghostBgHover },
    borderColor: button.ghostBorder,
    color: { default: button.ghostFg, ':hover': button.ghostFgHover }
  },

  fullWidth: { width: '100%' },

  disabled: {
    // `:disabled` never matches an anchor, so the state is styled from the class
    // and announced with aria-disabled.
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
      'aria-label': label,
      'aria-disabled': disabled || undefined,
      'aria-current': props.current ? ('true' as const) : undefined,
      ...applied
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
    <button type={props.type ?? 'button'} onClick={props.onClick} disabled={disabled} aria-label={label} {...applied}>
      {children}
    </button>
  )
}
