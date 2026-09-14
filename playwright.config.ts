import { defineConfig, devices } from '@playwright/test'

/**
 * End-to-end checks against a production build.
 *
 * `pnpm build` first: the server command starts the built output rather than
 * rebuilding, so a run stays quick enough to reach for while working.
 */
export default defineConfig({
  forbidOnly: Boolean(process.env.CI),
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  reporter: process.env.CI ? 'github' : 'list',
  retries: process.env.CI ? 1 : 0,
  testDir: './tests/e2e',
  use: { baseURL: 'http://localhost:3101' },
  webServer: {
    command: 'pnpm exec next start --port 3101',
    reuseExistingServer: !process.env.CI,
    url: 'http://localhost:3101'
  }
})
