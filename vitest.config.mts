import { fileURLToPath } from 'node:url'

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

/**
 * Tests run under Vite rather than Next's bundler, so StyleX never gets its
 * Babel pass and its compile-time calls would throw. `@stylexjs/stylex` is
 * aliased to a stub instead of compiled: these tests assert behaviour and
 * accessible markup, not styling, so class names are of no use to them.
 *
 * `.mts` because the package is CommonJS (Next's Babel loader requires it).
 */
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      {
        find: /^@stylexjs\/stylex$/,
        replacement: fileURLToPath(new URL('src/test/stylex.ts', import.meta.url))
      },
      /*
       * `next` publishes no `exports` map, so a bare `next/navigation` is left
       * to plain file resolution — and Vite's ESM resolver wants the extension
       * that Next's own bundler would have added. next-intl's client
       * navigation imports it that way, so anything rendering a locale-aware
       * `Link` needs this. Anchored, or it would also rewrite
       * `next/navigation-types/*`.
       */
      { find: /^next\/navigation$/, replacement: 'next/navigation.js' }
    ],
    // Vite reads the `~/*` paths straight from tsconfig.json.
    tsconfigPaths: true
  },
  test: {
    environment: 'jsdom',
    /*
     * Globals, so `describe`/`it`/`expect`/`vi` need no import in any test.
     * `no-importing-vitest-globals` enforces the same thing from the lint side;
     * `tsconfig.json` pulls in `vitest/globals` so the types follow.
     */
    globals: true,
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    setupFiles: ['./src/test/setup.ts'],
    // Jsdom keeps handles open past the run; forks let the worker exit cleanly.
    pool: 'forks',
    /*
     * next-intl has to go through Vite rather than being left to Node's own
     * loader, or the `next/navigation` alias above never gets a chance to
     * apply — an externalised dependency resolves its own imports.
     */
    server: { deps: { inline: ['next-intl'] } }
  }
})
