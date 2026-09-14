'use client'

import { type ReactNode } from 'react'

import { Field as BaseField } from '@base-ui/react/field'
import * as stylex from '@stylexjs/stylex'

import { text } from '~/styles/typography'

import styles from './field.styles'

/** The constraint failures a message can be attached to. */
export type FieldErrorMatch =
  | 'badInput'
  | 'customError'
  | 'patternMismatch'
  | 'rangeOverflow'
  | 'rangeUnderflow'
  | 'stepMismatch'
  | 'tooLong'
  | 'tooShort'
  | 'typeMismatch'
  | 'valueMissing'

interface FieldProps {
  /** Submitted name, and the key an error is reported against. */
  name: string
  label: ReactNode
  /** The control: an `Input`, a `Textarea`, a `Checkbox`. */
  children: ReactNode
  /** Standing help text, read out as the control's description. */
  description?: ReactNode
  /**
   * A message per constraint, in the page's language. Without an entry for the
   * constraint that failed the browser's own message is shown instead, which is
   * in the *browser's* language — so supply one for every constraint the
   * control declares.
   */
  errors?: Partial<Record<FieldErrorMatch, string>>
  /**
   * Extra validation, run once the native constraints have passed. Return a
   * message to reject the value, `null` to accept it.
   */
  validate?: (value: unknown) => string | string[] | null | Promise<string | string[] | null>
  /** When the field is checked. Overrides the `Form`'s own setting. */
  validationMode?: 'onBlur' | 'onChange' | 'onSubmit'
  /** Marks the field invalid from outside, for state the control cannot see. */
  invalid?: boolean
  disabled?: boolean
  /** Extra StyleX styles, merged after the base so they win. */
  sx?: stylex.StyleXStyles
}

/** The first mapped constraint that failed, or the control's own message. */
function messageFor(state: BaseField.Validity.State, errors: Partial<Record<FieldErrorMatch, string>>): ReactNode {
  for (const match of Object.keys(errors) as FieldErrorMatch[]) {
    if (state.validity[match]) {
      return errors[match]
    }
  }

  return state.error
}

/**
 * One labelled control, with its help text and its error.
 *
 * This is the unit a form is actually built from, and the reason it is a
 * component rather than four elements repeated per field is the wiring: the
 * label has to point at the control, the description and the error have to be
 * announced as its description, and the error has to know which constraint
 * failed. Base UI's `Field` does all of that from the composition alone — no
 * `htmlFor`, no `aria-describedby`, no ids threaded through by hand.
 *
 * The error is a single node rather than one per constraint. `Field.Error`
 * renders only while the field is invalid, and picks its text from the
 * validity: the mapped message for whichever constraint failed, falling back to
 * whatever the control itself reported — a `validate` return, or the browser's
 * own message.
 */
export function Field({
  name,
  label,
  children,
  description,
  errors,
  validate,
  validationMode,
  invalid,
  disabled,
  sx
}: FieldProps) {
  const errorProps = stylex.props(text.caption, styles.error, styles.spacedError)

  return (
    <BaseField.Root
      name={name}
      validate={validate}
      validationMode={validationMode}
      invalid={invalid}
      disabled={disabled}
      {...stylex.props(styles.root, sx)}
    >
      <BaseField.Label {...stylex.props(text.label, styles.label)}>{label}</BaseField.Label>

      {children}

      {description !== undefined && (
        <BaseField.Description {...stylex.props(text.caption, styles.description)}>{description}</BaseField.Description>
      )}

      {/*
        Two branches rather than one, because `children` has to be absent — not
        empty — for `Field.Error` to fall back to the message it holds itself.
      */}
      {errors === undefined ? (
        <BaseField.Error {...errorProps} />
      ) : (
        <BaseField.Error {...errorProps}>
          <BaseField.Validity>{(state) => messageFor(state, errors)}</BaseField.Validity>
        </BaseField.Error>
      )}
    </BaseField.Root>
  )
}
