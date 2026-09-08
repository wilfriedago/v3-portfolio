import { IBM_Plex_Mono, IBM_Plex_Sans, IBM_Plex_Serif } from 'next/font/google'

/**
 * The three IBM Plex families, loaded through `next/font`.
 *
 * Next downloads the faces at build time and serves them from our own domain,
 * so the browser never talks to Google, and it derives a metric-matched
 * fallback from each family so the swap costs no layout shift. The latin files
 * are preloaded; the other subsets are still self-hosted and fetched on demand
 * through their `unicode-range`.
 *
 * Each family is exposed as a CSS variable that `tokens/primitives.css` reads,
 * which keeps the token layer the single source of truth for the fallback
 * stacks. Only the faces the design uses are requested.
 */

/**
 * Each loader call has to be its own `const`: Next's font transform reads the
 * declaration, and merging these into one statement (as `one-var` would) fails
 * the build.
 */

/** Reading text. Variable, so 100–700 arrives in one file. */
const sans = IBM_Plex_Sans({
  display: 'swap',
  subsets: ['latin'],
  variable: '--font-ibm-plex-sans'
})

/**
 * Display and headings. No variable version upstream, so weights are listed —
 * and 600 has to be among them: `typography.ts` sets every heading to
 * `fontWeight.semibold`, so without the real face the browser synthesises one
 * by smearing the 500, which is visible at display sizes.
 */
const serif = IBM_Plex_Serif({
  display: 'swap',
  style: ['normal', 'italic'],
  subsets: ['latin'],
  variable: '--font-ibm-plex-serif',
  weight: ['400', '500', '600']
})

/** Metadata, labels and code. */
const mono = IBM_Plex_Mono({
  display: 'swap',
  subsets: ['latin'],
  variable: '--font-ibm-plex-mono',
  weight: ['400', '500']
})

/** Goes on `<html>` so every family resolves document-wide. */
export const fontVariables = `${sans.variable} ${serif.variable} ${mono.variable}`
