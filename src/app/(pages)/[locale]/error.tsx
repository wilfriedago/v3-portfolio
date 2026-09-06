'use client'

import { useEffect } from 'react'

import { ErrorFallback } from '~/components/organisms/error-fallback'

/**
 * The App Router's error boundary for this segment. Client-only by definition —
 * it needs the reset callback and runs after hydration.
 */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return <ErrorFallback error={error} resetErrorBoundary={reset} />
}
