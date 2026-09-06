import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

/**
 * Tests run under Vite rather than Next's bundler, so StyleX is not compiled
 * here — `stylex.props()` returns empty class names, which is fine: these tests
 * assert behaviour and accessible markup, not styling.
 *
 * `.mts` because the package is CommonJS (Next's Babel loader requires it).
 */
export default defineConfig({
  plugins: [react()],
  resolve: {
    // Vite reads the `~/*` paths straight from tsconfig.json.
    tsconfigPaths: true
  },
  test: {
    environment: 'jsdom',
    globals: false,
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    setupFiles: ['./src/test/setup.ts'],
    // jsdom keeps handles open past the run; forks let the worker exit cleanly.
    pool: 'forks'
  }
})
