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
    /*
     * Markdown representations live at `/<page>.md`, which no route segment can
     * express: `[slug]` would have to match `foo.md` and then be told apart
     * from the page at `foo`. The suffix is stripped here instead, and one
     * catch-all handler under `/md/` answers for every page and every locale.
     *
     * `beforeFiles` runs ahead of the page tree, so `/works/foo.md` reaches the
     * handler rather than matching `[locale]/works/[slug]` with a locale of
     * "works". The i18n proxy has already passed on it — its matcher skips
     * anything with an extension — so the locale prefix arrives intact for the
     * handler to read.
     */
    return { beforeFiles: [{ destination: '/md/:path', source: String.raw`/:path(.*)\.md` }] }
  }
}

export default withNextIntl(nextConfig)
