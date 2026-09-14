import * as stylex from '@stylexjs/stylex'

import { input, motion } from '~/styles/tokens.stylex'

/**
 * The box a text control sits in.
 *
 * Shared by the `Input` and `Textarea` atoms, which are the same rectangle and
 * differ only in how their block size is decided — a height for the one-liner,
 * padding and a minimum for the one that grows. Keeping the chrome here is what
 * stops the two from drifting a pixel apart.
 *
 * The border is the only thing that moves: it lifts on hover, turns accent on
 * focus, and goes red once the field has actually failed validation. `invalid`
 * is applied from the control's Base UI state rather than the `:invalid`
 * pseudo-class, because `:invalid` matches an empty required field the moment
 * it renders — the visitor would be told off for not having typed yet.
 */
export const control = stylex.create({
  base: {
    '::placeholder': {
      color: input.placeholder
    },
    backgroundColor: input.bg,
    borderColor: { ':focus': input.borderFocus, ':hover': input.borderHover, default: input.border },
    borderRadius: input.radius,
    borderStyle: 'solid',
    borderWidth: input.borderWidth,
    color: input.fg,
    fontSize: input.fontSize,
    // Never let a control overflow the column it was placed in.
    inlineSize: '100%',
    minInlineSize: 0,
    paddingInline: input.paddingInline,
    transitionDuration: motion.fast,
    transitionProperty: 'border-color',
    transitionTimingFunction: motion.ease
  },

  /** Wins over hover and focus: the failure is the more important signal. */
  invalid: {
    borderColor: { ':focus': input.borderInvalid, ':hover': input.borderInvalid, default: input.borderInvalid }
  },

  disabled: {
    cursor: 'not-allowed',
    opacity: 'var(--disabled-opacity)'
  }
})
