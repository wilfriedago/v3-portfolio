'use client'

import { useEffect } from 'react'

import { supportsWebMcp } from '~/lib/webmcp/adapter'
import { type PortfolioSnapshot } from '~/lib/webmcp/snapshot'

/**
 * Registers the site's read-only tools, in the browsers that have somewhere to
 * register them.
 *
 * Renders nothing. There is no visual change, no layout box and no work on the
 * critical path: the effect runs after paint, and in a browser without WebMCP
 * it returns immediately, having done one property lookup.
 *
 * The tool definitions are behind a dynamic `import()` on purpose. They and the
 * snapshot they close over would otherwise be in the main bundle for every
 * visitor, the overwhelming majority of whom have no agent to offer them to.
 * The check comes first, the code is fetched second, and a browser that cannot
 * use any of it downloads none of it.
 */
export function WebMcpTools({ snapshot }: { snapshot: PortfolioSnapshot }) {
  useEffect(() => {
    if (!supportsWebMcp()) {
      return
    }

    /*
     * The effect may be torn down before the import resolves — a fast
     * navigation, or StrictMode's double-invoke in development. `disposed`
     * covers the gap; after it, `unregister` is what the cleanup calls.
     */
    let disposed = false
    let unregister: (() => void) | undefined

    void (async () => {
      try {
        const [{ registerTools }, { createReadOnlyTools }] = await Promise.all([
          import('~/lib/webmcp/adapter'),
          import('~/lib/webmcp/tools')
        ])
        if (disposed) {
          return
        }
        unregister = registerTools(createReadOnlyTools(snapshot))
      } catch {
        /* An experimental API that failed to load is not a page error. */
      }
    })()

    return () => {
      disposed = true
      unregister?.()
    }
  }, [snapshot])

  return null
}
