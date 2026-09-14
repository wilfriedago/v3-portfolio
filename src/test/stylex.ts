/**
 * StyleX with the compiler taken out.
 *
 * StyleX is a compile-time library: `create`, `defineVars`, `defineConsts` and
 * `keyframes` are calls the Babel plugin is meant to consume, and they throw if
 * they survive to runtime. Tests run under plain Vite with no Babel pass, so
 * this stands in for the package — see the alias in `vitest.config.mts`.
 *
 * Token objects come back untouched, because their values are already the
 * `var(--token)` strings a component reads. `props` returns nothing at all:
 * these tests assert behaviour and accessible markup, never styling, and a
 * component spreading an empty object renders exactly as it otherwise would
 * minus the class name.
 */

type Styles = Record<string, unknown>

/** Identity — a style object is only ever handed straight back to `props`. */
export function create<T extends Styles>(styles: T): T {
  return styles
}

export function defineVars<T extends Styles>(vars: T): T {
  return vars
}

export function defineConsts<T extends Styles>(consts: T): T {
  return consts
}

export function keyframes(): string {
  return 'keyframes'
}

/**
 * Takes no parameters on purpose: callers pass any number of styles and JavaScript
 * discards them, which is the whole behaviour being stubbed.
 */
export function props(): { className?: string; style?: Record<string, string> } {
  return {}
}
