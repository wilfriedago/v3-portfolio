import { NotFoundFallback } from '~/components/organisms/not-found-fallback'

/**
 * The 404 for anything under a locale that calls `notFound()` — a work entry or
 * a note whose slug does not exist, or any address the catch-all below this
 * segment picks up.
 *
 * It renders inside the locale layout, so it arrives with the nav, the footer
 * and the reader's own language already in place. A URL that matches no route
 * at all never gets this far; `app/not-found.tsx` is the one that catches those.
 */
export default function NotFound() {
  return <NotFoundFallback />
}
