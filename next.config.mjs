/**
 * Velite compiles `content/**` into `.velite/` before Next reads it.
 *
 * It runs from here rather than from a webpack hook because the webpack plugin
 * is incompatible with Turbopack, and running it as a separate npm script would
 * lose the `--watch` rebuild during `next dev`.
 */
const isDev = process.argv.includes('dev')
const isBuild = process.argv.includes('build')

if (!process.env.VELITE_STARTED && (isDev || isBuild)) {
  process.env.VELITE_STARTED = '1'
  const { build } = await import('velite')
  await build({ watch: isDev, clean: !isDev })
}

import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,

  // The StyleX Babel plugin needs to see the source; see babel.config.cjs.
  experimental: {
    optimizePackageImports: ['@stylexjs/stylex']
  },

  async redirects() {
    // Both legacy paths point at the current feed route.
    return [
      { source: '/rss.xml', destination: '/feed', permanent: true },
      { source: '/feed.xml', destination: '/feed', permanent: true }
    ]
  }
}

export default withNextIntl(nextConfig)
