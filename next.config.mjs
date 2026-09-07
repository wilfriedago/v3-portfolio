// @ts-check

/**
 * Velite compiles `content/**` into `.velite/` before Next reads it.
 *
 * It runs from here rather than from a webpack hook because the webpack plugin
 * is incompatible with Turbopack, and running it as a separate npm script would
 * lose the `--watch` rebuild during `next dev`.
 */
import createNextIntlPlugin from 'next-intl/plugin'

const isDev = process.argv.includes('dev'),
  isBuild = process.argv.includes('build')

if (!process.env.VELITE_STARTED && (isDev || isBuild)) {
  process.env.VELITE_STARTED = '1'
  const { build } = await import('velite')
  await build({ clean: !isDev, watch: isDev })
}

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts'),
  /** @type {import('next').NextConfig} */
  nextConfig = {
    reactStrictMode: true,
    reactCompiler: true,
    typedRoutes: true,
    poweredByHeader: false, // Avoid leaking information about the server stack to clients.

    // The StyleX Babel plugin needs to see the source; see babel.config.js.
    experimental: {
      optimizePackageImports: ['@stylexjs/stylex']
    },

    async redirects() {
      return [
        // The legacy path points at the current feed route.
        { destination: '/feed.xml', permanent: true, source: '/rss.xml' }
      ]
    },
    rewrites() {
      // Implement redirect for the locales that are not supported by the app.
      return []
    }
  }

export default withNextIntl(nextConfig)
