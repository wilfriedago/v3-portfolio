# Wilfried Ago — portfolio

Personal site: work, projects, writing, and the usual `/about`, `/now` and
`/uses` pages, in English, French and German.

Built with **Next.js 16** (App Router, server components), **StyleX** for
styling, **Velite** for the content layer, and **next-intl** for i18n.

## Getting started

```bash
pnpm install
pnpm dev          # http://localhost:3000
```

`pnpm dev` and `pnpm build` run Velite first (see `next.config.mjs`), which
compiles `contents/**` into `.velite/`. That directory is generated — it is
gitignored and never edited by hand.

## Commands

| Command          | What it does                                 |
| ---------------- | -------------------------------------------- |
| `pnpm dev`       | Dev server, with Velite watching `contents/` |
| `pnpm build`     | Production build                             |
| `pnpm start`     | Serve the production build                   |
| `pnpm test`      | Vitest                                       |
| `pnpm lint`      | Oxlint                                       |
| `pnpm format`    | Oxfmt (`format:check` to verify only)        |
| `pnpm typecheck` | `tsc --noEmit`                               |
| `pnpm check`     | format check + lint + typecheck              |

## Content

Content lives in `contents/<locale>/<collection>/*.mdx`:

```
contents/
  en/writing/hello-world.mdx
  fr/writing/hello-world.mdx
  de/writing/hello-world.mdx
```

- **A file's language comes from its directory**, not from frontmatter. The
  slug is shared across languages, which is what lets the language switcher stay
  on the same entry when you change language.
- Schemas live in `velite.config.ts`. Frontmatter is validated at build time and
  a bad field **fails the build** rather than shipping a broken page.
- Reading time and word count are derived from the body, so they cannot drift.
- `draft: true` hides an entry without deleting it.

Collections: `writing` (essays), `work` (longer case studies), `projects`
(personal work and open-source contributions). Any project with a `liveUrl` is
surfaced automatically in the nav's Projects dropdown.

Essays can use the diagram components in `src/components/mdx-diagrams.tsx`
without importing them — they are provided to MDX automatically.

## Styling

Three layers, in order of precedence:

1. `src/styles/theme.css` — **the single source of truth for every design
   value.** Raw literals live here and nowhere else.
2. `src/styles/tokens.stylex.ts` — typed StyleX handles onto those values.
   Import these in components; `stylex.create` fails the build on a token that
   does not exist.
3. `src/styles/global.css` and `prose.css` — the reset, document chrome, and
   MDX prose. These exist because StyleX has no descendant selector by design,
   and MDX emits bare `h2`/`p`/`pre` elements no component touches.

`src/app/globals.css` is the entry point; the `@stylex` directive in it is where
the compiled atomic CSS is injected.

The palette is dark-only: a near-black ground, warm off-white text, and a single
matcha accent. A light theme would override `theme.css` and nothing else.

## Internationalisation

- Locales: `en` (default, unprefixed), `fr`, `de` — configured in
  `src/i18n/routing.ts`.
- UI strings live in `messages/*.json`. A test asserts the three catalogues have
  **identical key sets**, so a missing translation fails CI rather than silently
  falling back.
- Import `Link`, `usePathname` and `useRouter` from `~/i18n/navigation`, never
  from `next/link` or `next/navigation` — the i18n versions add the locale
  prefix automatically.

## SEO

Every page emits a locale-correct canonical, `hreflang` alternates for the
languages it actually exists in (plus `x-default`), and locale-aware Open Graph
tags. `src/lib/seo.ts` is the one place that builds those URLs. Writing pages
also emit `BlogPosting` JSON-LD, and `/about` emits `Person`.

`sitemap.xml`, `robots.txt` and `feed.xml` are generated from the content layer
and the locale list, so a new entry or translation appears without edits.

## Deploying

Targets Vercel. Set `NEXT_PUBLIC_SITE_ORIGIN` to the real domain — without it
every canonical URL points at `example.com`.

## Before this is really yours

Search the tree for `TODO(wilfried)`. The placeholders are in
`src/config/site.ts` (name, role, domain, socials, resume), the `messages/*.json`
catalogues, and the example entries in `contents/`.

## Licence

GPL-3.0 — inherited from the project this was forked from. A published
derivative has to stay GPL-3 with source available.
