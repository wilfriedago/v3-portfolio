import '@fontsource-variable/ibm-plex-sans'
import '@fontsource/ibm-plex-serif/400.css'
import '@fontsource/ibm-plex-serif/400-italic.css'
import '@fontsource/ibm-plex-serif/500.css'
import '@fontsource/ibm-plex-mono/400.css'
import '@fontsource/ibm-plex-mono/500.css'

import '../../globals.css'

import * as stylex from '@stylexjs/stylex'
import type { Metadata, Viewport } from 'next'
import { hasLocale, NextIntlClientProvider } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'

import { Analytics } from '~/components/analytics'
import { BackToTop } from '~/components/molecules/back-to-top'
import { Cursor } from '~/components/organisms/cursor'
import { Footer } from '~/components/organisms/footer'
import { Nav } from '~/components/organisms/nav'
import { site } from '~/config/site'
import { localeTags, routing, type Locale } from '~/i18n/routing'
import { getLiveProjects } from '~/lib/content'
import { localizedAlternates, localizedUrl } from '~/lib/seo'
import { color, font, fontSize, layout, motion, radius, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  skipLink: {
    position: 'fixed',
    top: { default: '-100px', ':focus': space.x4 },
    left: space.x4,
    zIndex: 1000,
    paddingBlock: space.x3,
    paddingInline: space.x4,
    backgroundColor: color.accent,
    color: color.fgOnAccent,
    borderRadius: radius.sm,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    transitionProperty: 'top',
    transitionDuration: motion.base,
    transitionTimingFunction: motion.ease
  },
  main: {
    position: 'relative',
    paddingTop: layout.navHeight
  }
})

/** Prerenders all three languages rather than rendering them on demand. */
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()

  const t = await getTranslations({ locale, namespace: 'writing' })

  return {
    metadataBase: new URL(site.origin),
    title: { default: site.title, template: `%s | ${site.name}` },
    description: site.description,
    applicationName: site.name,
    authors: [{ name: site.name, url: site.origin }],
    creator: site.name,
    alternates: {
      ...localizedAlternates(locale),
      types: { 'application/rss+xml': '/feed' }
    },
    openGraph: {
      type: 'website',
      siteName: site.name,
      locale: localeTags[locale],
      alternateLocale: routing.locales.filter((l) => l !== locale).map((l) => localeTags[l]),
      url: localizedUrl(locale),
      title: site.title,
      description: t('description')
    },
    twitter: { card: 'summary_large_image', title: site.title, description: site.description },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 }
    }
  }
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  // Matches --color-bg in src/styles/theme.css.
  themeColor: '#0b0d10'
}

export default async function LocaleLayout({
  children,
  params
}: {
  children: ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()

  // Opts this layout into static rendering for the locale.
  setRequestLocale(locale)

  const t = await getTranslations({ locale, namespace: 'nav' })
  const liveProjects = getLiveProjects(locale as Locale).map(({ slug, title, liveUrl }) => ({
    slug,
    title,
    liveUrl
  }))

  return (
    <html lang={locale}>
      <body>
        <NextIntlClientProvider>
          <a href="#main-content" {...stylex.props(styles.skipLink)}>
            {t('skipToContent')}
          </a>
          <Cursor />
          <Nav liveProjects={liveProjects} />
          <main id="main-content" {...stylex.props(styles.main)}>
            {children}
          </main>
          <Footer />
          <BackToTop />
          <Analytics />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
