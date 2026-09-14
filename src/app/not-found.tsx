import '~/styles/app.css'

import * as stylex from '@stylexjs/stylex'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages } from 'next-intl/server'

import { MAIN_CONTENT_ID, SkipLink } from '~/components/molecules/skip-link'
import { Footer } from '~/components/organisms/footer'
import { Nav } from '~/components/organisms/nav'
import { NotFoundFallback } from '~/components/organisms/not-found-fallback'

import { routing } from '~/i18n/routing'
import { fontVariables } from '~/styles/fonts'
import { layout } from '~/styles/tokens.stylex'

const styles = stylex.create({
  main: { paddingTop: layout.navHeight, position: 'relative' }
})

/**
 * The last-resort 404, for an address that reaches no locale at all.
 *
 * Almost nothing gets here. A request for `/nonexistent` is given a locale by
 * the i18n proxy and lands on the catch-all inside `[locale]`, which renders
 * the 404 in the reader's own language with the full layout around it. What is
 * left over are the paths the proxy skips because they carry an extension —
 * `/whatever.txt` — and the internal `/md/…` namespace. They have no locale to
 * read, so this answers in the default one.
 *
 * It renders no `<html>` or `<body>` of its own. The root layout of this app
 * lives inside a route group, at `(pages)/[locale]/layout.tsx`, and Next treats
 * that as the document — so a file here that opened its own `<html>` produced a
 * second one nested inside the first. Browsers drop that, which is why an
 * unknown address answered with a blank page. The wrapper Next supplies is
 * bare, so the pieces that make this page look like the rest of the site — the
 * stylesheet, the font variables, the landmarks — are named here explicitly.
 */
export default async function GlobalNotFound() {
  const locale = routing.defaultLocale
  const messages = await getMessages({ locale })

  return (
    <div className={fontVariables}>
      <NextIntlClientProvider locale={locale} messages={messages}>
        <SkipLink />
        <Nav />
        <main id={MAIN_CONTENT_ID} tabIndex={-1} {...stylex.props(styles.main)}>
          <NotFoundFallback />
        </main>
        <Footer />
      </NextIntlClientProvider>
    </div>
  )
}
