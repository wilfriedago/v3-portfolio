import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { ImageResponse } from 'next/og'

import { site } from '~/config/site'

/**
 * The social card every page shares.
 *
 * Rendered by Satori rather than the browser, which means none of the site's
 * CSS is available here: no custom properties, no StyleX, no stylesheet. The
 * palette below is therefore the dark theme's values written out literally, and
 * it has to be kept in step with `tokens/primitives.css` by hand. Dark rather
 * than both, because a shared link has no viewer preference to read.
 *
 * Only the three faces the card actually sets are loaded, from `assets/fonts/`
 * rather than from `node_modules`: these are read at build time, and a
 * dependency directory is not something a deployment can be relied on to still
 * have. Satori reads `woff` but not `woff2`, which is why the uncompressed
 * files are the ones committed.
 */

/** Matches the dark palette in `tokens/primitives.css` and `semantics.css`. */
const palette = {
  accent: '#a3c46b',
  bg: '#0b0d10',
  border: 'rgba(232, 230, 225, 0.09)',
  fg: '#e8e6e1',
  fgMuted: '#a9a49b',
  fgSubtle: '#726d65'
}

export const OG_SIZE = { height: 630, width: 1200 }

export const OG_CONTENT_TYPE = 'image/png'

/** `process.cwd()` is the project root for both `next build` and `next dev`. */
function fontPath(file: string): string {
  return join(process.cwd(), 'assets', 'fonts', file)
}

async function loadFonts() {
  const [serif, sans, mono] = await Promise.all([
    readFile(fontPath('ibm-plex-serif-600.woff')),
    readFile(fontPath('ibm-plex-sans-400.woff')),
    readFile(fontPath('ibm-plex-mono-500.woff'))
  ])

  return [
    { data: serif, name: 'Plex Serif', style: 'normal' as const, weight: 600 as const },
    { data: sans, name: 'Plex Sans', style: 'normal' as const, weight: 400 as const },
    { data: mono, name: 'Plex Mono', style: 'normal' as const, weight: 500 as const }
  ]
}

/**
 * Satori has no line clamping, so an over-long description is cut here — at a
 * word boundary, since a card ending mid-word reads as a rendering bug.
 */
function clamp(text: string, limit = 170): string {
  if (text.length <= limit) {
    return text
  }

  const cut = text.slice(0, limit)
  const lastSpace = cut.lastIndexOf(' ')
  return `${(lastSpace > limit * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`
}

interface OgCard {
  /** The small monospace line above the title: a section, or a role. */
  eyebrow: string
  title: string
  /** One or two lines under the title. Long text is clamped, not scaled. */
  description?: string
}

/**
 * The site's monogram: a bracket pair around a centre dot.
 *
 * Redrawn here rather than imported from `~/components/atoms/monogram`, which
 * styles itself through StyleX — Satori would render it unstyled. The geometry
 * is the same, so the two stay recognisably one mark.
 */
function Monogram() {
  return (
    <svg width="44" height="44" viewBox="0 0 32 32" fill="none">
      <path d="M11 5 H5 V27 H11" stroke={palette.accent} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M21 5 H27 V27 H21" stroke={palette.accent} strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="16" cy="16" r="3.1" fill={palette.accent} />
    </svg>
  )
}

export async function ogCard({ eyebrow, title, description }: OgCard): Promise<ImageResponse> {
  return new ImageResponse(
    <div
      style={{
        backgroundColor: palette.bg,
        // The accent wash the hero uses, pulled to the corner the mark sits in.
        backgroundImage: `radial-gradient(900px 500px at 0% 0%, rgba(163, 196, 107, 0.10), transparent 70%)`,
        color: palette.fg,
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        justifyContent: 'space-between',
        padding: '72px 80px',
        width: '100%'
      }}
    >
      <div style={{ alignItems: 'center', display: 'flex', gap: 20 }}>
        <Monogram />
        <span
          style={{
            color: palette.fgSubtle,
            fontFamily: 'Plex Mono',
            fontSize: 24,
            letterSpacing: '0.08em',
            textTransform: 'uppercase'
          }}
        >
          {eyebrow}
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <span
          style={{
            // Long titles wrap rather than shrink past this second step; the
            // schema caps a title at 120 characters, which fits in three lines.
            fontFamily: 'Plex Serif',
            fontSize: title.length > 48 ? 64 : 76,
            letterSpacing: '-0.02em',
            lineHeight: 1.1
          }}
        >
          {title}
        </span>
        {description && (
          <span
            style={{
              color: palette.fgMuted,
              fontFamily: 'Plex Sans',
              fontSize: 28,
              lineHeight: 1.45,
              maxWidth: 900
            }}
          >
            {clamp(description)}
          </span>
        )}
      </div>

      <div
        style={{
          alignItems: 'center',
          borderTop: `1px solid ${palette.border}`,
          color: palette.fgSubtle,
          display: 'flex',
          fontFamily: 'Plex Mono',
          fontSize: 22,
          justifyContent: 'space-between',
          paddingTop: 28
        }}
      >
        {/* The role, not the name: the name is either the title or the domain. */}
        <span style={{ color: palette.fgMuted }}>{site.role}</span>
        <span>{site.origin.replace('https://', '')}</span>
      </div>
    </div>,
    { ...OG_SIZE, fonts: await loadFonts() }
  )
}
