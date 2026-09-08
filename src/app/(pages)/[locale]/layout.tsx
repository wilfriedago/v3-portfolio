import '~/styles/app.css'

import { type Metadata, type Viewport } from 'next'
import { notFound } from 'next/navigation'

import * as stylex from '@stylexjs/stylex'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { NextIntlClientProvider, hasLocale } from 'next-intl'
import { getTranslations } from 'next-intl/server'

import { InlineScript } from '~/components/atoms/inline-script'
import { BackToTop } from '~/components/molecules/back-to-top'
import { SkipLink } from '~/components/molecules/skip-link'
import { Cursor } from '~/components/organisms/cursor'
import { Footer } from '~/components/organisms/footer'
import { Nav } from '~/components/organisms/nav'

import { site } from '~/config/site'
import { localeTags, routing } from '~/i18n/routing'
import { type Locale } from '~/i18n/routing'
import { getLiveProjects } from '~/lib/content'
import { localizedAlternates, localizedUrl } from '~/lib/seo'
import { THEME_INIT_SCRIPT } from '~/lib/theme'
import { fontVariables } from '~/styles/fonts'
import { color, font, fontSize, layout, motion, radius, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  main: {
    paddingTop: layout.navHeight,
    position: 'relative'
  },
  skipLink: {
    backgroundColor: color.accent,
    borderRadius: radius.sm,
    color: color.fgOnAccent,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    left: space.x4,
    paddingBlock: space.x3,
    paddingInline: space.x4,
    position: 'fixed',
    top: { ':focus': space.x4, default: '-100px' },
    transitionDuration: motion.base,
    transitionProperty: 'top',
    transitionTimingFunction: motion.ease,
    zIndex: 1000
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
      types: { 'application/rss+xml': '/feed' }
    },
    applicationName: site.name,
    authors: [{ name: site.name, url: site.origin }],
    creator: site.name,
    description: site.description,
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

  const liveProjects = getLiveProjects(locale as Locale).map(({ slug, title, liveUrl }) => ({
    liveUrl,
    slug,
    title
  }))

  return (
    <html lang={locale} className={fontVariables} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        {/* First thing in the body: sets the palette before anything paints. */}
        <InlineScript html={THEME_INIT_SCRIPT} />
        <NextIntlClientProvider>
          <SkipLink />
          <Cursor />
          <Nav liveProjects={liveProjects} />
          <main id="main-content" {...stylex.props(styles.main)}>
            {children}
          </main>
          <Footer />
          <BackToTop />
          <SpeedInsights />
          <Analytics mode={process.env.NODE_ENV === 'production' ? 'production' : 'development'} />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
