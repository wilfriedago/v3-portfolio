import '@testing-library/jest-dom/vitest'

import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// Jsdom has no layout engine and throws "Not implemented" for these. The app
// calls them on navigation, so stub them once rather than per test.
vi.stubGlobal('scrollTo', vi.fn<typeof globalThis.scrollTo>())
globalThis.HTMLElement.prototype.scrollIntoView = vi.fn<typeof Element.prototype.scrollIntoView>()

afterEach(() => {
  cleanup()
})
