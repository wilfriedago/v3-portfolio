/**
 * `<ViewTransition>` and `addTransitionType` are React canary APIs. The App
 * Router bundles the canary channel, so they exist at runtime — but
 * `@types/react` only declares them under `react/canary`.
 *
 * This is the declaration-only form documented in that file: the empty
 * specifier list is load-bearing. `react/canary` has no runtime module behind
 * it, so a side-effect import would resolve to nothing; the empty braces make
 * this a types-only import whose sole job is to pull the canary
 * `declare module 'react'` augmentation into the program. Nothing imports this
 * file, and nothing should.
 */

// oxlint-disable-next-line import/no-empty-named-blocks, unicorn/require-module-specifiers
import {} from 'react/canary'
