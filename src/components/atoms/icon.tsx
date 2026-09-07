import * as stylex from '@stylexjs/stylex'

const styles = stylex.create({
    glyph: {
      // Inherits colour and sits on the text baseline, so it never needs styling
      // At the call site.
      display: 'inline-block',
      lineHeight: 1
    }
  }),
  /** The small directional glyphs used across links and buttons. */
  GLYPHS = {
    arrowLeft: '←',
    arrowRight: '→',
    arrowUpRight: '↗',
    chevronDown: '▾'
  } as const

export type IconName = keyof typeof GLYPHS

/**
 * Text glyphs rather than SVG: at this size they hint better, inherit colour
 * for free, and cost nothing to load. Always decorative — the surrounding link
 * or button carries the accessible name.
 */
export function Icon({ name, sx }: { name: IconName; sx?: stylex.StyleXStyles }) {
  return (
    <span aria-hidden="true" {...stylex.props(styles.glyph, sx)}>
      {GLYPHS[name]}
    </span>
  )
}
