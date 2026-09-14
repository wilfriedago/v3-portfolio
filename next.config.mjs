// @ts-check

/**
 * Velite compiles `content/**` into `.velite/` before Next reads it.
 *
 * It runs from here rather than from a webpack hook because the webpack plugin
 * is incompatible with Turbopack, and running it as a separate npm script would
 * lose the `--watch` rebuild during `next dev`.
 */
import createNextIntlPlugin from 'next-intl/plugin'

const isDev = process.argv.includes('dev')
const isBuild = process.argv.includes('build')

if (!process.env.VELITE_STARTED && (isDev || isBuild)) {
  process.env.VELITE_STARTED = '1'
  const { build } = await import('velite')
  await build({ clean: !isDev, watch: isDev })
}

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  reactCompiler: true,
  typedRoutes: true,
  poweredByHeader: false, // Avoid leaking information about the server stack to clients.

  // The StyleX Babel plugin needs to see the source; see babel.config.js.
  experimental: {
    optimizePackageImports: ['@stylexjs/stylex']
  },

  async redirects() {
    /*
     * `/work` and `/projects` became one `/works` collection. Both old indexes
     * and every old entry URL keep working, in every language: redirects run
     * before the i18n proxy, so the locale prefix has to be matched here rather
     * than left to next-intl.
     */
    const moved = [
      ['/work', '/works'],
      ['/work/:slug', '/works/:slug'],
      ['/projects', '/works'],
      ['/projects/:slug', '/works/:slug']
    ]

    return [
      // The legacy path points at the current feed route.
      { destination: '/feed.xml', permanent: true, source: '/rss.xml' },
      ...moved.flatMap(([source, destination]) => [
        { destination, permanent: true, source },
        { destination: `/:locale${destination}`, permanent: true, source: `/:locale(fr|de)${source}` }
      ])
    ]
  },
  rewrites() {
    // Implement redirect for the locales that are not supported by the app.
    return []
  }
}

export default withNextIntl(nextConfig)
