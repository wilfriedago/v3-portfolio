import { ViewTransition, type ReactNode } from 'react'

/**
 * Wraps a page so navigating into it slides.
 *
 * The direction comes from the link, not from here: a `<Link>` that goes
 * deeper tags its navigation `nav-forward`, one that comes back tags it
 * `nav-back`, and this maps those types onto the matching CSS classes in
 * `src/styles/view-transitions.css`.
 *
 * `default: 'none'` in both maps, and on the component, is what keeps it
 * quiet. Every Next navigation is a React Transition, so without it this
 * would fire on lateral moves too — sliding between About and Uses would
 * imply a hierarchy that is not there.
 *
 * Goes in a page, never in a layout: layouts persist across navigations, so
 * their `enter`/`exit` only ever fire on the first mount. It also has to be
 * the outermost element of the page — a `<ViewTransition>` with a DOM node
 * above it inside the same page does not animate on enter or exit.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition
      default="none"
      enter={{ 'nav-back': 'nav-back', 'nav-forward': 'nav-forward', default: 'none' }}
      exit={{ 'nav-back': 'nav-back', 'nav-forward': 'nav-forward', default: 'none' }}
    >
      {children}
    </ViewTransition>
  )
}
