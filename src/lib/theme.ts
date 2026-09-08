export type Theme = 'light' | 'dark'

/**
 * Where an explicit choice is remembered. No entry means "follow the system",
 * which is the state a first-time visitor is in.
 */
export const THEME_STORAGE_KEY = 'theme'

/**
 * Stamps `data-theme` on `<html>` before the page paints.
 *
 * This has to be a blocking inline script, and it has to run before the body
 * is parsed: the alternative is painting the default palette and correcting it
 * once React hydrates, which is the flash. Rendered from the layout, it
 * executes while the rest of the document is still being parsed, so the first
 * frame the browser paints already has the right theme.
 *
 * Kept deliberately small and dependency-free — it is inlined into every HTML
 * response. `try`/`catch` because reading `localStorage` throws outright in
 * some privacy modes, and a broken theme is not worth a broken page.
 */
export const THEME_INIT_SCRIPT = `try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');document.documentElement.dataset.theme=t==='light'||t==='dark'?t:matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}catch(e){document.documentElement.dataset.theme='dark'}`

/**
 * The theme the init script resolves to: an explicit choice when there is one,
 * the system preference otherwise. Mirrors `THEME_INIT_SCRIPT` exactly, down to
 * falling back to dark when storage cannot be read, so reading it back and
 * re-deriving it can never disagree. Client only.
 */
export function resolveTheme(): Theme {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY)
    if (stored === 'light' || stored === 'dark') {
      return stored
    }
    return globalThis.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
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
