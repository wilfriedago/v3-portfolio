'use client'

import { Field } from '@base-ui/react/field'
import * as stylex from '@stylexjs/stylex'

import { control } from '~/styles/control'

import styles from './textarea.styles'

interface TextareaProps {
  /** Visible rows before it scrolls. The visitor can still drag it taller. */
  rows?: number
  /** Submitted name. Omit inside a `Field`, which names its control already. */
  name?: string
  /** Controlled value. Pair with `onValueChange`. */
  value?: string
  /** Uncontrolled starting value. */
  defaultValue?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  required?: boolean
  disabled?: boolean
  readOnly?: boolean
  minLength?: number
  maxLength?: number
  /** Accessible name, when no visible label names the control. */
  label?: string
  /** Extra StyleX styles, merged after the base so they win. */
  sx?: stylex.StyleXStyles
}

/**
 * A multi-line text control.
 *
 * Base UI ships no textarea of its own, so this is `Field.Control` — the same
 * primitive `Input` is built on — composed into a `textarea` through `render`.
 * That keeps the whole of the field integration (touched, dirty, filled,
 * focused, validity, the associated label) and only swaps the element, which is
 * the documented route rather than a workaround.
 *
 * `Field.Control` also stops short of submitting the form on Enter once it is
 * no longer an `input`, which is what you want in a message box.
 */
export function Textarea({
  rows = 8,
  name,
  value,
  defaultValue,
  onValueChange,
  placeholder,
  required,
  disabled,
  readOnly,
  minLength,
  maxLength,
  label,
  sx
}: TextareaProps) {
  return (
    <Field.Control
      render={<textarea rows={rows} />}
      name={name}
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      placeholder={placeholder}
      required={required}
      disabled={disabled}
      readOnly={readOnly}
      minLength={minLength}
      maxLength={maxLength}
      aria-label={label}
      className={(state) =>
        stylex.props(
          control.base,
          styles.textarea,
          state.valid === false && control.invalid,
          state.disabled && control.disabled,
          sx
        ).className
      }
    />
  )
}
