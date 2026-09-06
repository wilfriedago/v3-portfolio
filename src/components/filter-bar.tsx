import * as stylex from '@stylexjs/stylex'
import { Link } from '~/i18n/navigation'

import { color, font, fontSize, motion, radius, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  bar: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: space.x2
  },
  chip: {
    paddingBlock: space.x2,
    paddingInline: space.x4,
    borderRadius: radius.full,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: { default: color.border, ':hover': color.borderStrong },
    backgroundColor: { default: 'transparent', ':hover': color.surface },
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    color: { default: color.textSecondary, ':hover': color.text },
    transitionProperty: 'color, background-color, border-color',
    transitionDuration: motion.fast,
    transitionTimingFunction: motion.ease
  },
  active: {
    borderColor: color.accentBorder,
    backgroundColor: color.accentSurface,
    color: color.accent
  }
})

export interface FilterOption {
  /** Stable key and the visible label if `label` is omitted. */
  value: string
  label?: string
  /** Where the chip navigates. Toggling back off is the caller's decision. */
  href: string
  active: boolean
}

interface FilterBarProps {
  /** Describes the axis being filtered, e.g. "Filter writing by tag". */
  label: string
  options: FilterOption[]
}

/** A row of link-shaped filter chips. Filters live in the URL, not in state. */
export function FilterBar({ label, options }: FilterBarProps) {
  if (options.length === 0) return null

  return (
    <nav aria-label={label} {...stylex.props(styles.bar)}>
      {options.map((option) => (
        <Link
          key={option.value}
          href={option.href}
          aria-current={option.active ? 'true' : undefined}
          {...stylex.props(styles.chip, option.active && styles.active)}
        >
          {option.label ?? option.value}
        </Link>
      ))}
    </nav>
  )
}
