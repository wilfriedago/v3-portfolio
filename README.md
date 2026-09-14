# Wilfried Ago — portfolio

Personal site: work, projects, notes, and the usual `/about`, `/now` and
`/uses` pages, in English, French and German.

Built with **Next.js 16** (App Router, server components), **StyleX** for
styling, **Velite** for the content layer, and **next-intl** for i18n. Set in
**IBM Plex**.

## Getting started

```bash
pnpm install
pnpm dev          # http://localhost:3000
```

`pnpm dev` and `pnpm build` run Velite first (see `next.config.mjs`), which
compiles `contents/**` into `.velite/`. That directory is generated — it is
gitignored and never edited by hand.

## Commands

| Command              | What it does                                   |
| -------------------- | ---------------------------------------------- |
| `pnpm dev`           | Dev server, with Velite watching `contents/`   |
| `pnpm build`         | Production build                               |
| `pnpm start`         | Serve the production build                     |
| `pnpm test`          | Vitest                                         |
| `pnpm lint`          | Oxlint                                         |
| `pnpm format`        | Oxfmt (`format:check` to verify only)          |
| `pnpm typecheck`     | `tsc --noEmit`                                 |
| `pnpm check`         | format check + lint + typecheck                |
| `pnpm content:sync`  | Import published notes from the Obsidian vault |
| `pnpm content:watch` | The same, re-running as the vault changes      |

## Content

Content lives in `contents/<locale>/<collection>/*.mdx`:

```
contents/
  en/notes/hello-world.mdx
  fr/notes/hello-world.mdx
  de/notes/hello-world.mdx
```

- **A file's language comes from its directory**, not from frontmatter. The
  slug is shared across languages, which is what lets the language switcher stay
  on the same entry when you change language.
- Schemas live in `velite.config.ts`. Frontmatter is validated at build time and
  a bad field **fails the build** rather than shipping a broken page.
- Reading time and word count are derived from the body, so they cannot drift.
- `draft: true` hides an entry without deleting it.

Collections: `notes` (essays), `work` (longer case studies), `projects`
(personal work and open-source contributions). Any project with a `liveUrl` is
surfaced automatically in the nav's Projects dropdown.

Essays can use the diagram components in `src/components/mdx-diagrams.tsx`
without importing them — they are provided to MDX automatically.

### Writing in Obsidian

`contents/` can be written by hand, or imported from an Obsidian vault by
`scripts/sync-vault.mjs`. A note opts in with frontmatter:

```yaml
publish: true
collection: notes # notes | work | projects
locale: en # en | fr | de, defaults to en
```

Nothing is ever swept in by folder — a vault holds private material, and the
failure mode of a folder rule is publishing something by accident. Run
`pnpm content:sync`, or `pnpm content:watch` beside `pnpm dev` to have
Velite rebuild as you type. The vault path defaults to the iCloud Obsidian
directory; `OBSIDIAN_VAULT` overrides it.

The importer resolves Obsidian syntax as it writes, so the `.mdx` that lands in
`contents/` is plain and reviewable in a diff:

| In the vault                              | In `contents/`                                     |
| ----------------------------------------- | -------------------------------------------------- |
| `[[Note]]` pointing at a published note   | a link to its permalink                            |
| `[[Note]]` pointing at an unpublished one | its label as plain text                            |
| `![[image.png]]`                          | copied to `public/images/vault/<slug>/` and linked |
| `![[Note]]`                               | a link — MDX cannot transclude                     |
| `> [!note] Title`                         | a blockquote with a bolded lead                    |
| `==highlight==`                           | `<mark>`                                           |
| `%%comment%%`, `^block-id`                | removed                                            |
| `Array<string>`, `{braces}` in prose      | escaped, so MDX does not read them as markup       |

A link to an _unpublished_ note degrades to text rather than a dead URL, because
the alternative discloses the title of a private note. Resolution happens here
rather than in the MDX pipeline because only this script holds the vault index —
which is what knows whether a link target is published at all.

Required frontmatter is checked before writing, so an error names the vault file
rather than the generated one. `contents/.vault-sync.json` records what was
written: unpublishing a note deletes its output on the next run, and files absent
from the manifest are hand-authored and never touched.

Templates for each collection live in the vault at `90 System/Templates/`.

## Components

Atomic design, without `templates` or `pages` — Next layouts and routes already
fill those roles:

- **`atoms/`** — UI primitives: `Button`, `Badge`, `Icon`, `Text`, `Container`,
  `Prose`, `Monogram`, `PhotoFrame`, `EmptyState`, `ReadingProgress`, and the
  form controls `Input`, `Textarea`, `Checkbox`.
- **`molecules/`** — small compositions: `TagList`, `FilterBar`, `BackLink`,
  `AdjacentNav`, `Stat`, `StatusCard`, `WritingItem`, `LanguageSwitcher`,
  `Field`.
- **`organisms/`** — page sections: `Nav`, `Footer`, `Hero`, `Section`,
  `PageHeader`, `ArticleHeader`, the cards, `Cursor`, `Mdx`.

`analytics.tsx` sits at the root because it renders no UI, and `mdx.tsx` is an
organism because it composes the diagram organisms — an atom importing an
organism would invert the layering.

`Button` is the only button: variants `primary` / `secondary` / `outline` /
`ghost`, sizes `sm` / `md` / `lg`, rendering a `button`, a locale-aware `Link`
or a plain anchor depending on props. Its prop surface is deliberately narrow
rather than a DOM passthrough — widen it when something concrete needs it.

## Forms

Base UI, and no form library. `Form` turns off native validation, runs every
field's constraints on submit, moves focus to the first field that failed, and
hands the values over as an object — which is the whole of what the one form on
this site needs.

The controls are atoms; `Field` is the molecule that binds one of them to its
label, its help text and its error. The wiring that usually gets written by hand
— `htmlFor`, `aria-describedby`, ids threaded between four elements — comes from
the composition instead:

```tsx
<Form onFormSubmit={(values) => …}>
  <Field name="email" label={t('email')} errors={{ typeMismatch: t('errors.email') }}>
    <Input type="email" autoComplete="email" required />
  </Field>
</Form>
```

Pass `Field` a message per constraint. Without one it falls back to the
browser's own text, which is in the _browser's_ language rather than the page's
— a mismatch worth avoiding on a site that ships in three.

`Input` and `Textarea` share their box through `src/styles/control.ts`, and
every colour, radius and measure comes from the `input`, `field` and `checkbox`
component tokens.

## Design tokens

Three layers, each only referencing the one above it:

```
src/styles/tokens/
  primitives.css   raw values, named for what they are (--matcha-500)
  semantics.css    purpose, resolving to primitives (--color-accent)
  components.css   component-owned values (--button-radius, --nav-item-fg)
```

Components consume **semantic and component** tokens, never primitives. A
palette change happens in `primitives.css` alone, and the light theme overrides
`semantics.css` and nothing else.

`src/styles/tokens.stylex.ts` exposes typed StyleX handles onto these, named to
match the semantic layer so the two cannot drift. `stylex.create` fails the
build on a token that does not exist.

## Typography

`src/styles/typography.ts` defines the scale once as named styles — `display`,
`heading1`–`heading3`, `eyebrow`, `body`, `bodySmall`, `caption`, `label`,
`code`, `lead`. Apply a name via the `Text` atom or by spreading the style;
never respecify size, weight, line height and tracking in a component.

Serif for display and headings, sans for reading, mono for metadata.

The three families load through `next/font` in `src/styles/fonts.ts`. Next
downloads the faces at build time and serves them from our own domain, so the
browser never contacts Google, and it derives a metric-matched fallback per
family so the swap costs no layout shift. `<html>` carries the CSS variables
that `tokens/primitives.css` reads, which leaves the fallback stacks in the
token layer, and only the faces the design uses are requested. The
`@fontsource/*` packages stay on as devDependencies solely for the resume build
below, which needs font files on disk.

## Global stylesheets

`src/styles/global.css` and `prose.css` hold the reset, document chrome and MDX
prose. They exist because StyleX has no descendant selector by design, and MDX
emits bare `h2`/`p`/`pre` elements no component touches.

`src/app/globals.css` is the entry point; the `@stylex` directive in it is where
the compiled atomic CSS is injected.

Dark is the palette the site is designed in — a near-black ground, warm
off-white text, and a single matcha accent — and it is what `:root` defines. The
light theme is the `[data-theme='light']` block at the foot of `semantics.css`,
which redefines the colour tokens and nothing else. It reaches for the deep end
of the matcha ramp because the accent that carries a dark page reads at 1.9:1 on
an off-white one; every text pair was checked against WCAG AA.

Which theme a visitor gets is decided before the page paints. `src/lib/theme.ts`
holds a small blocking script, rendered at the top of `<body>`, that stamps
`data-theme` from their stored choice or, failing that, from
`prefers-color-scheme`. Painting the default and correcting it after hydration
is exactly the flash it exists to avoid. Until someone uses the toggle in the
nav, the page keeps following the system, including a change made mid-visit.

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

## Resume

Typst sources live in `public/resume/` — English, French and German sharing
`style.typ`. Build them with:

```bash
pnpm resume:build
```

That first runs `resume:fonts`, which decompresses the IBM Plex and Font Awesome
faces out of `node_modules` into a gitignored `.fonts/` cache, because Typst
reads TTF/OTF and every npm font package ships woff2. **No font file is
committed.** Builds pass `--ignore-system-fonts` so a machine with IBM Plex
already installed cannot mask a broken cache.

The compiled PDFs in `public/pdfs/` **are** committed: Typst is not available in
a Vercel build, so they are deploy artefacts. Rebuild them whenever a `.typ`
source changes.

Note: the French and German editions run to three pages. IBM Plex Sans is wider
than the font previously (silently) in use, and those translations are ~15%
longer than the English. Trimming a few lines from Interests would bring them
back to two.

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
