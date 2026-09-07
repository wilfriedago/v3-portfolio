import rehypeAutolinkHeadings from 'rehype-autolink-headings'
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
const LOCALES = new Set(['en', 'fr', 'de']),
  COLLECTION_DIRS = new Set(['writing', 'work', 'projects'])

function localeFrom(path: string): string {
  const segments = path.replaceAll('\\', '/').split('/'),
    collectionIndex = segments.findLastIndex((segment) => COLLECTION_DIRS.has(segment)),
    candidate = collectionIndex > 0 ? segments[collectionIndex - 1] : undefined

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
    .optional(),
  diagram = s
    .object({
      caption: s.string().optional(),
      nodes: s.array(s.string()).min(1),
      separator: s.string().optional(),
      separators: s.array(s.string()).optional()
    })
    .optional(),
  /** Fields every collection carries, so sorting and routing behave the same everywhere. */
  shared = {
    /** Compiled MDX, rendered by `<Mdx />`. */
    code: s.mdx(),
    draft: s.boolean().default(false),
    featured: s.boolean().default(false),
    order: s.number().optional(),
    title: s.string().max(120)
  },
  writing = defineCollection({
    name: 'Writing',
    pattern: '*/writing/**/*.mdx',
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
        tags: s.array(s.string()).default([])
      })
      .transform((data, { meta }) => {
        const locale = localeFrom(meta.path)
        return { ...data, locale, permalink: `/writing/${data.slug}` }
      })
  }),
  work = defineCollection({
    name: 'Work',
    pattern: '*/work/**/*.mdx',
    schema: s
      .object({
        ...shared,
        date: s.isodate(),
        description: s.string().max(600),
        diagram,
        eyebrow: s.string(),
        slug: s.string(),
        stat,
        tech: s.array(s.string()).default([])
      })
      .transform((data, { meta }) => {
        const locale = localeFrom(meta.path)
        return { ...data, locale, permalink: `/work/${data.slug}` }
      })
  }),
  projects = defineCollection({
    name: 'Project',
    pattern: '*/projects/**/*.mdx',
    schema: s
      .object({
        ...shared,
        description: s.string().max(600),
        diagram,
        kind: s.enum(['personal', 'contribution']),
        link: s.string().url(),
        liveLabel: s.string().optional(),
        liveUrl: s.string().url().optional(),
        prNumber: s.number().optional(),
        prUrl: s.string().url().optional(),
        pypiUrl: s.string().url().optional(),
        repo: s.string().url().optional(),
        slug: s.string(),
        stat,
        status: s.enum(['active', 'merged', 'open', 'closed', 'released', 'wip']).optional(),
        tags: s.array(s.string()).default([]),
        upstream: s.string().optional(),
        year: s.number()
      })
      .transform((data, { meta }) => {
        const locale = localeFrom(meta.path)
        return { ...data, locale, permalink: `/projects/${data.slug}` }
      })
  })

export default defineConfig({
  collections: { projects, work, writing },
  mdx: {
    // Headings get ids and become linkable; `prose.css` reveals the anchor on hover.
    remarkPlugins: [remarkGfm],
    rehypePlugins: [rehypeSlug, [rehypeAutolinkHeadings, { behavior: 'wrap' }]]
  },
  output: {
    assets: 'public/static',
    base: '/static/',
    clean: true,
    data: '.velite'
  },
  root: 'contents'
})
