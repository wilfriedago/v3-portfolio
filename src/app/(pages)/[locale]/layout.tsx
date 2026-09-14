import '~/styles/app.css'

import { type Metadata, type Viewport } from 'next'
import { notFound } from 'next/navigation'
import Script from 'next/script'

import * as stylex from '@stylexjs/stylex'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { NextIntlClientProvider, hasLocale } from 'next-intl'
import { getTranslations } from 'next-intl/server'

import { WebMcpTools } from '~/components/atoms/webmcp-tools'
import { BackToTop } from '~/components/molecules/back-to-top'
import { MAIN_CONTENT_ID, SkipLink } from '~/components/molecules/skip-link'
import { Cursor } from '~/components/organisms/cursor'
import { Footer } from '~/components/organisms/footer'
import { Nav } from '~/components/organisms/nav'

import { site } from '~/config/site'
import { localeTags, routing } from '~/i18n/routing'
import { LLMS_TXT_URL, localizedAlternates, localizedUrl } from '~/lib/seo'
import { THEME_INIT_SCRIPT } from '~/lib/theme'
import { buildPortfolioSnapshot } from '~/lib/webmcp/snapshot'
import { fontVariables } from '~/styles/fonts'
import { layout } from '~/styles/tokens.stylex'

const styles = stylex.create({
  main: {
    paddingTop: layout.navHeight,
    position: 'relative'
  }
})

/** Prerender all three languages rather than rendering them on demand. */
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) {
    notFound()
  }

  const t = await getTranslations({ locale, namespace: 'notes' })

  return {
    alternates: {
      ...localizedAlternates(locale),
      types: { 'application/rss+xml': '/feed.xml' }
    },
    applicationName: site.name,
    authors: [{ name: site.name, url: site.origin }],
    creator: site.name,
    description: site.description,
    /*
     * Declared rather than dropped in as `app/icon.svg`: the file convention
     * attaches to the segment it sits in, and this app's `<html>` is rendered
     * by this layout inside `(pages)/[locale]`, so a root-level icon file is
     * never picked up. Declaring it also stops the browser probing
     * `/favicon.ico`, which is what was logging a 404 on every page load.
     */
    icons: { icon: [{ type: 'image/svg+xml', url: '/icon.svg' }], shortcut: '/icon.svg' },
    metadataBase: new URL(site.origin),
    openGraph: {
      alternateLocale: routing.locales.filter((l) => l !== locale).map((l) => localeTags[l]),
      description: t('description'),
      locale: localeTags[locale],
      siteName: site.name,
      title: site.title,
      type: 'website',
      url: localizedUrl(locale)
    },
    robots: {
      follow: true,
      googleBot: { follow: true, index: true, 'max-image-preview': 'large', 'max-snippet': -1 },
      index: true
    },
    title: { default: site.title, template: `%s | ${site.name}` },
    twitter: { card: 'summary_large_image', description: site.description, title: site.title }
  }
}

export const viewport: Viewport = {
  // Both palettes ship; which one applies is decided per visitor.
  colorScheme: 'light dark',
  // Each matches --color-bg for that theme in src/styles/tokens/semantics.css.
  themeColor: [
    { color: '#0b0d10', media: '(prefers-color-scheme: dark)' },
    { color: '#faf8f5', media: '(prefers-color-scheme: light)' }
  ]
}

interface LocaleLayoutProps {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params

  if (!hasLocale(routing.locales, locale)) {
    notFound()
  }

  return (
    <html lang={locale} className={fontVariables} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        {/*
         * Points every page at the `/llms.txt` that covers it, which llms.txt
         * v2 names as the way a reader landing on one deep link finds the rest
         * of the site. One file covers the whole origin, so it is declared
         * here rather than per page; the Markdown alternate is the per-page
         * half of the pair and comes from each route's own metadata.
         *
         * A bare `<link>`: the Metadata API has no field for this relation,
         * and React hoists the tag into `<head>` from the server render, so it
         * is in the HTML a crawler is handed rather than added by script.
         */}
        <link rel="describedby" href={LLMS_TXT_URL} type="text/plain" />
      </head>
      <body>
        <Script
          id="theme-init"
          strategy="beforeInteractive"
          type={typeof document === 'undefined' ? 'text/javascript' : 'text/plain'}
          suppressHydrationWarning
        >
          {THEME_INIT_SCRIPT}
        </Script>
        <NextIntlClientProvider>
          <SkipLink />
          <Cursor />
          <Nav />
          <main id={MAIN_CONTENT_ID} tabIndex={-1} {...stylex.props(styles.main)}>
            {children}
          </main>
          <Footer />
          <BackToTop />
          {/*
           * Agent tools, on every page for the same reason the nav is: an
           * agent arrives on whichever URL it was given. Renders nothing, and
           * loads nothing in a browser without WebMCP.
           */}
          <WebMcpTools snapshot={buildPortfolioSnapshot(locale)} />
          <SpeedInsights />
          <Analytics mode={process.env.NODE_ENV === 'production' ? 'production' : 'development'} />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
