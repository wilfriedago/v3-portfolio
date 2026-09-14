import rehypeAutolinkHeadings from 'rehype-autolink-headings'
import rehypePrettyCode from 'rehype-pretty-code'
import rehypeSlug from 'rehype-slug'
import remarkGfm from 'remark-gfm'
import { defineCollection, defineConfig, s } from 'velite'

/**
 * The content layer.
 *
 * These schemas replace the hand-rolled frontmatter validators the site used to
 * carry: Velite validates at build time, fails the build on a bad entry, and
 * emits typed data into `.velite/` that the app imports directly. Adding a field
 * here is the only step needed to make it available and type-safe everywhere.
 */

/**
 * The locale is the directory a file sits in, directly above its collection
 * folder: `<root>/<locale>/<collection>/<file>.mdx`.
 *
 * Derived from the path rather than from a frontmatter field, so a file's
 * language comes from where it lives and cannot be forgotten. Anchored on the
 * collection folder rather than the content root, so renaming the root does not
 * silently make everything fall back to the default locale.
 */
const LOCALES = new Set(['en', 'fr', 'de'])
const COLLECTION_DIRS = new Set(['notes', 'works'])

function localeFrom(path: string): string {
  const segments = path.replaceAll('\\', '/').split('/')
  const collectionIndex = segments.findLastIndex((segment) => COLLECTION_DIRS.has(segment))
  const candidate = collectionIndex > 0 ? segments[collectionIndex - 1] : undefined

  if (candidate === undefined || !LOCALES.has(candidate)) {
    throw new Error(
      `[velite] could not determine a locale for ${path}. ` +
        `Expected <root>/<${[...LOCALES].join('|')}>/<${[...COLLECTION_DIRS].join('|')}>/file.mdx`
    )
  }
  return candidate
}

const stat = s
  .object({
    label: s.string(),
    number: s.string()
  })
  .optional()
const diagram = s
  .object({
    caption: s.string().optional(),
    nodes: s.array(s.string()).min(1),
    separator: s.string().optional(),
    separators: s.array(s.string()).optional()
  })
  .optional()
/** Fields every collection carries, so sorting and routing behave the same everywhere. */
const shared = {
  /** Compiled MDX, rendered by `<Mdx />`. */
  code: s.mdx(),
  draft: s.boolean().default(false),
  featured: s.boolean().default(false),
  order: s.number().optional(),
  /**
   * The body exactly as written, before MDX compilation.
   *
   * `code` is the same prose compiled to a React component, which is the one
   * form that cannot be turned back into text. The Markdown representations
   * under `/*.md` serve this instead, so the agent-readable copy of an entry
   * and the rendered page are the same words from the same file rather than
   * two documents that have to be kept in step by hand.
   */
  raw: s.raw(),
  title: s.string().max(120)
}
const notes = defineCollection({
  name: 'Note',
  pattern: '*/notes/**/*.mdx',
  schema: s
    .object({
      ...shared,
      date: s.isodate(),
      excerpt: s.string().max(400),
      liveLabel: s.string().optional(),
      liveUrl: s.string().url().optional(),
      /** Derived, so "8 min read" can never drift from the actual text. */
      metadata: s.metadata(),
      pypiUrl: s.string().url().optional(),
      repo: s.string().url().optional(),
      slug: s.string(),
      tags: s.array(s.string()).default([]),
      /** Headings for the in-page nav. Two levels is as deep as a post goes. */
      toc: s.toc({ maxDepth: 3 }),
      /**
       * Set only when a published entry is revised. Left unset, the structured
       * data reports the publication date as the modification date, which is
       * what an untouched post means; inventing a fresher one would be a claim
       * the text does not support.
       */
      updated: s.isodate().optional()
    })
    .transform((data, { meta }) => {
      const locale = localeFrom(meta.path)
      return { ...data, locale, permalink: `/notes/${data.slug}` }
    })
})
/**
 * Everything built, in one collection.
 *
 * Case studies and open-source projects used to be two collections behind two
 * routes, which meant two schemas, two indexes and two card components for what
 * a reader experiences as one body of work. They are one collection now, and
 * `kind` is what separates them — it drives the index's filters, which card
 * renders an entry, and how the semantic layer types it.
 *
 * The fields split the same way. `date`, `description` and `tech` are true of
 * every entry. `eyebrow` belongs to a case study, where it names the employer
 * and the role; the rest — `repo`, `link`, `prUrl`, `status` — belong to an
 * entry with code behind it. Optional rather than split into variants, because
 * Velite schemas have no discriminated union and an entry that grows a repo
 * should not have to change type.
 */
const works = defineCollection({
  name: 'Work',
  pattern: '*/works/**/*.mdx',
  schema: s
    .object({
      ...shared,
      date: s.isodate(),
      description: s.string().max(600),
      diagram,
      /** Case studies only: "<organisation> · <role>", in the reader's language. */
      eyebrow: s.string().optional(),
      kind: s.enum(['case-study', 'personal', 'contribution']),
      /** Where the thing lives when it is not a case study. */
      link: s.string().url().optional(),
      liveLabel: s.string().optional(),
      liveUrl: s.string().url().optional(),
      prNumber: s.number().optional(),
      prUrl: s.string().url().optional(),
      pypiUrl: s.string().url().optional(),
      repo: s.string().url().optional(),
      slug: s.string(),
      stat,
      status: s.enum(['active', 'merged', 'open', 'closed', 'released', 'wip']).optional(),
      tech: s.array(s.string()).default([]),
      /** See `notes.updated`. */
      updated: s.isodate().optional(),
      upstream: s.string().optional()
    })
    .transform((data, { meta }) => {
      const locale = localeFrom(meta.path)
      return { ...data, locale, permalink: `/works/${data.slug}` }
    })
})

export default defineConfig({
  collections: { works, notes },
  mdx: {
    // Headings get ids and become linkable; `prose.css` reveals the anchor on hover.
    remarkPlugins: [remarkGfm],
    rehypePlugins: [
      rehypeSlug,
      /*
       * Shiki highlights at build time, so no highlighter reaches the browser.
       * Both palettes are emitted as `--shiki-light` / `--shiki-dark` custom
       * properties on each token and `prose.css` picks one from `data-theme`,
       * which keeps the code in step with the site's own toggle rather than
       * with `prefers-color-scheme` alone.
       *
       * `keepBackground: false` drops Shiki's own background: the block keeps
       * the surface `prose.css` gives it, and only the token colours come from
       * the theme.
       */
      [rehypePrettyCode, { keepBackground: false, theme: { dark: 'vitesse-dark', light: 'vitesse-light' } }],
      [rehypeAutolinkHeadings, { behavior: 'wrap' }]
    ]
  },
  output: {
    assets: 'public/static',
    base: '/static/',
    clean: true,
    data: '.velite'
  },
  root: 'contents'
})
