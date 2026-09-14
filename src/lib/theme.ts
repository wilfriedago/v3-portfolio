export type Theme = 'light' | 'dark'

/**
 * Where an explicit choice is remembered. No entry means "follow the system",
 * which is the state a first-time visitor is in.
 */
export const THEME_STORAGE_KEY = 'theme'

/**
 * Stamps `data-theme` on `<html>` before the page paints — and only when the
 * visitor has actually chosen a theme.
 *
 * The system case needs no script at all: `:root` carries `color-scheme: light
 * dark` and every colour token is a `light-dark()` pair, so an unstamped
 * document paints the operating system's palette on the first frame. This runs
 * for the one case CSS cannot see, a stored choice that disagrees with the
 * system, and it has to be a blocking inline script before the body is parsed —
 * the alternative is painting one palette and correcting it at hydration, which
 * is the flash.
 *
 * Kept deliberately small and dependency-free; it is inlined into every HTML
 * response. `try`/`catch` because reading `localStorage` throws outright in some
 * privacy modes, and there the right move is to stamp nothing and let the
 * stylesheet follow the system.
 */
export const THEME_INIT_SCRIPT = `try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}`

/**
 * The theme the page is actually painting: an explicit choice when there is
 * one, the system preference otherwise. The toggle needs this to label itself,
 * which the stylesheet cannot tell it — CSS resolves the palette without ever
 * naming the result.
 *
 * The two branches mirror the stylesheet exactly: a stored choice matches the
 * `[data-theme]` rules, and everything else — including storage throwing —
 * matches the `color-scheme: light dark` default. Client only.
 */
export function resolveTheme(): Theme {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY)
    if (stored === 'light' || stored === 'dark') {
      return stored
    }
  } catch {
    // Storage denied. The document is unstamped and following the system, so
    // that is what to report.
  }

  return globalThis.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

/** Applies a theme and remembers it as an explicit choice. Client only. */
export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    // Storage denied: the theme still applies, it just will not survive a reload.
  }
}

/**
 * Whether the visitor has picked a theme themselves. While they have not, the
 * page keeps following the system, including when the system changes mid-visit.
 */
export function hasExplicitChoice(): boolean {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY)
    return stored === 'light' || stored === 'dark'
  } catch {
    return false
  }
}
