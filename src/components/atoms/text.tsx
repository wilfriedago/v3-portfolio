import  { type ElementType, type ReactNode } from 'react'

import * as stylex from '@stylexjs/stylex'

import { text } from '~/styles/typography'
import  { type TextVariant } from '~/styles/typography'

/** The element each variant renders when `as` is not given. */
const DEFAULT_ELEMENT: Record<TextVariant, ElementType> = {
  body: 'p',
  bodySmall: 'p',
  caption: 'span',
  code: 'code',
  display: 'h1',
  eyebrow: 'p',
  heading1: 'h1',
  heading2: 'h2',
  heading3: 'h3',
  label: 'span',
  lead: 'p'
}

interface TextProps {
  variant: TextVariant
  /**
   * Overrides the element without changing the style — a `heading2` rendered as
   * an `h3` because of where it sits in the outline, say. Keeping these
   * independent is what stops visual hierarchy from dictating document
   * structure, or the reverse.
   */
  as?: ElementType
  id?: string
  children: ReactNode
  /** Extra StyleX styles, merged after the variant so they win. */
  style?: stylex.StyleXStyles
}

/**
 * Applies a named style from the typographic scale. Prefer this over
 * re-declaring font size, weight, line height and tracking in a component.
 */
export function Text({ variant, as, id, children, style }: TextProps) {
  const Component = as ?? DEFAULT_ELEMENT[variant]
  return (
    <Component id={id} {...stylex.props(text[variant], style)}>
      {children}
    </Component>
  )
}
