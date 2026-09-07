import * as stylex from '@stylexjs/stylex'

/**
 * The one knob for inline icons.
 *
 * Icons come straight from `lucide-react` at the call site there is no `Icon`
 * component to wrap them. What they do share is size and alignment, and that
 * lives here so twenty call sites cannot drift.
 *
 * Sized in `em` and stroked in `currentColor`, so an icon tracks the font size
 * and colour of the text it sits in, the way the text glyphs it replaced did.
 * CSS beats the `width`/`height` attributes Lucide renders, so no `size` prop
 * is needed at the call site.
 */
export const icon = stylex.create({
  inline: {
    blockSize: '1em',
    // Never let flex layout squash an icon next to a long label.
    flexShrink: 0,
    inlineSize: '1em',
    strokeWidth: 2,
    // Sits the glyph on the text baseline rather than the line box.
    verticalAlign: '-0.125em'
  }
})
