'use client'

import { type ReactNode } from 'react'

import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox'
import * as stylex from '@stylexjs/stylex'
import { CheckIcon, MinusIcon } from 'lucide-react'

import { text } from '~/styles/typography'

import styles from './checkbox.styles'

interface CheckboxProps {
  /**
   * Visible label, rendered inside an enclosing `label` so the whole row is a
   * hit target. Leave it out when something else names the control — a
   * `Field.Label`, or a `Field.Item` in a group — and pass `label` instead if
   * nothing visible does.
   */
  children?: ReactNode
  /** Submitted name. Omit inside a `Field`, which names its control already. */
  name?: string
  /** Controlled state. Pair with `onCheckedChange`. */
  checked?: boolean
  /** Uncontrolled starting state. */
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  /** Neither ticked nor unticked: a parent of a partly-ticked group. */
  indeterminate?: boolean
  /** Identifies this box within a checkbox group. */
  value?: string
  required?: boolean
  disabled?: boolean
  readOnly?: boolean
  /** Accessible name, when no visible label names the control. */
  label?: string
  /** Extra StyleX styles, merged after the base so they win. */
  sx?: stylex.StyleXStyles
}

/**
 * A tick box.
 *
 * Base UI's checkbox rather than a bare `input type="checkbox"`: the box is a
 * `span` that can actually be styled, with a hidden real input beside it that
 * carries the form value and the native semantics. That also buys the mixed
 * state, which `indeterminate` on a native input can only be set through the
 * DOM and never survives a re-render.
 *
 * `children` is the visible label and goes inside an enclosing `label`, which
 * is the simplest of the labelling patterns and the one that makes the text a
 * hit target too. Without `children` this renders the box alone, for the cases
 * where a `Field.Label` or a `Field.Item` in a group does the naming.
 */
export function Checkbox({
  children,
  name,
  checked,
  defaultChecked,
  onCheckedChange,
  indeterminate,
  value,
  required,
  disabled,
  readOnly,
  label,
  sx
}: CheckboxProps) {
  const box = (
    <BaseCheckbox.Root
      name={name}
      checked={checked}
      defaultChecked={defaultChecked}
      onCheckedChange={onCheckedChange}
      indeterminate={indeterminate}
      value={value}
      required={required}
      disabled={disabled}
      readOnly={readOnly}
      // An enclosing label already names it; `aria-label` would then be a
      // second, competing name rather than a fallback.
      aria-label={children === undefined ? label : undefined}
      className={(state) =>
        stylex.props(
          styles.box,
          (state.checked || state.indeterminate) && styles.boxChecked,
          state.valid === false && styles.boxInvalid,
          state.disabled && styles.disabled,
          sx
        ).className
      }
    >
      {/* Mounted only while ticked or mixed, so it needs no empty state. */}
      <BaseCheckbox.Indicator {...stylex.props(styles.indicator)}>
        {indeterminate ? (
          <MinusIcon aria-hidden="true" {...stylex.props(styles.tick)} />
        ) : (
          <CheckIcon aria-hidden="true" {...stylex.props(styles.tick)} />
        )}
      </BaseCheckbox.Indicator>
    </BaseCheckbox.Root>
  )

  if (children === undefined) {
    return box
  }

  return (
    <label {...stylex.props(text.bodySmall, styles.label)}>
      {box}
      {children}
    </label>
  )
}
