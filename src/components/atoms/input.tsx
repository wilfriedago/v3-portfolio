'use client'

import { Input as BaseInput } from '@base-ui/react/input'
import * as stylex from '@stylexjs/stylex'

import { control } from '~/styles/control'

import styles from './input.styles'

/** The text-ish types this input carries. Widen it when something needs to. */
export type InputType = 'email' | 'password' | 'search' | 'tel' | 'text' | 'url'

interface InputProps {
  type?: InputType
  /** Submitted name. Omit inside a `Field`, which names its control already. */
  name?: string
  /** Controlled value. Pair with `onValueChange`. */
  value?: string
  /** Uncontrolled starting value. */
  defaultValue?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  autoComplete?: string
  inputMode?: 'email' | 'numeric' | 'search' | 'tel' | 'text' | 'url'
  required?: boolean
  disabled?: boolean
  readOnly?: boolean
  minLength?: number
  maxLength?: number
  pattern?: string
  /** Accessible name, when no visible label names the control. */
  label?: string
  /** Extra StyleX styles, merged after the base so they win. */
  sx?: stylex.StyleXStyles
}

/**
 * A single-line text control.
 *
 * Base UI's `Input`, which is the piece that knows how to talk to `Field` and
 * `Form`: it reports its own touched, dirty, filled, focused and validity state
 * upward, so a label can be associated and an error shown without either being
 * wired up by hand. Outside a `Field` it degrades to a plain styled input.
 *
 * Colour, radius, padding and height all come from the `input` component
 * tokens, and the box itself is shared with `Textarea` through `control`.
 *
 * The prop surface is deliberately narrow rather than a DOM passthrough, the
 * same way `Button`'s is: widen it when something concrete needs it.
 */
export function Input({
  type = 'text',
  name,
  value,
  defaultValue,
  onValueChange,
  placeholder,
  autoComplete,
  inputMode,
  required,
  disabled,
  readOnly,
  minLength,
  maxLength,
  pattern,
  label,
  sx
}: InputProps) {
  return (
    <BaseInput
      type={type}
      name={name}
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      placeholder={placeholder}
      autoComplete={autoComplete}
      inputMode={inputMode}
      required={required}
      disabled={disabled}
      readOnly={readOnly}
      minLength={minLength}
      maxLength={maxLength}
      pattern={pattern}
      aria-label={label}
      // Base UI takes `className` as a function of the control's own state;
      // StyleX supplies the class. `valid` is `null` until the field has been
      // validated, so only an explicit `false` paints the error border.
      className={(state) =>
        stylex.props(
          control.base,
          styles.input,
          state.valid === false && control.invalid,
          state.disabled && control.disabled,
          sx
        ).className
      }
    />
  )
}
