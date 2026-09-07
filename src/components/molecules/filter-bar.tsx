import * as stylex from '@stylexjs/stylex'

import { Button } from '~/components/atoms/button'

import { space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  bar: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: space.x2
  }
})

export interface FilterOption {
  /** Stable key, and the visible label when `label` is omitted. */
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

/**
 * A row of filter chips. Filters live in the URL, not in state, so each chip is
 * a link — which also means they are shareable and work without JavaScript.
 */
export function FilterBar({ label, options }: FilterBarProps) {
  if (options.length === 0) {
    return null
  }

  return (
    <nav aria-label={label} {...stylex.props(styles.bar)}>
      {options.map((option) => (
        <Button
          key={option.value}
          href={option.href}
          size="sm"
          variant={option.active ? 'outline' : 'secondary'}
          current={option.active}
        >
          {option.label ?? option.value}
        </Button>
      ))}
    </nav>
  )
}
