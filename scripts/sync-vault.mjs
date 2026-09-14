import { watch } from 'node:fs'
import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { parse as parseYaml, stringify as stringifyYaml } from 'yaml'

/**
 * Imports notes from an Obsidian vault into `contents/`.
 *
 * The vault is the place writing happens; this repository is the published
 * output. A note opts in with `publish: true` in its frontmatter — nothing is
 * ever swept in by folder, because the vault holds private material and the
 * failure mode of a folder rule is publishing something by accident.
 *
 * Obsidian syntax is resolved here rather than in the MDX pipeline, because
 * only this script has the vault index: it is what knows that `[[Some Note]]`
 * points at a *published* note (and so becomes a real link) or an unpublished
 * one (and so degrades to plain text, rather than leaking a private title as a
 * broken URL). The `.mdx` that lands in `contents/` is therefore self-contained
 * and reviewable in a diff, and the build stays independent of the vault.
 *
 * Run via `pnpm content:sync`, or `pnpm content:sync --watch` alongside
 * `next dev` to have Velite rebuild as you type in Obsidian.
 */

const VAULT =
  process.env.OBSIDIAN_VAULT ??
  path.join(process.env.HOME ?? '', 'Library/Mobile Documents/iCloud~md~obsidian/Documents/thewlabs')
const CONTENTS = path.resolve('contents')
/** Attachments land here; `public/static/` belongs to Velite and is gitignored. */
const ASSETS = path.resolve('public/images/vault')
const ASSETS_URL = '/images/vault'
/**
 * Written files are recorded so that unpublishing a note deletes its output.
 * Anything absent from this manifest is hand-authored and never touched.
 */
const MANIFEST = path.join(CONTENTS, '.vault-sync.json')

const LOCALES = new Set(['en', 'fr', 'de'])
/** Directories that hold no publishable prose. */
const SKIP_DIRS = new Set(['.obsidian', '.git', '.trash', '.claude', 'Files', 'Excalidraw', 'thumbnails'])

/**
 * The frontmatter each collection accepts, mirroring `velite.config.ts`.
 * Velite is still the enforcing schema — this list only decides which vault
 * keys travel through, so that Obsidian bookkeeping (`type`, `created`,
 * `cssclasses`, …) stays out of the published file.
 *
 * Keep in step with `velite.config.ts` when a field is added there.
 */
const SHARED = ['draft', 'featured', 'order', 'title']
const COLLECTIONS = {
  notes: {
    fields: [...SHARED, 'date', 'excerpt', 'liveLabel', 'liveUrl', 'pypiUrl', 'repo', 'slug', 'tags'],
    required: ['title', 'date', 'excerpt', 'slug']
  },
  projects: {
    fields: [
      ...SHARED,
      'description',
      'diagram',
      'kind',
      'link',
      'liveLabel',
      'liveUrl',
      'prNumber',
      'prUrl',
      'pypiUrl',
      'repo',
      'slug',
      'stat',
      'status',
      'tags',
      'upstream',
      'year'
    ],
    required: ['title', 'description', 'kind', 'link', 'slug', 'year']
  },
  work: {
    fields: [...SHARED, 'date', 'description', 'diagram', 'eyebrow', 'slug', 'stat', 'tech'],
    required: ['title', 'date', 'description', 'eyebrow', 'slug']
  }
}

const warnings = []
const warn = (message) => warnings.push(message)

/** `My Note Title` -> `my-note-title`. */
function slugify(value) {
  return String(value)
    .normalize('NFKD')
    .replaceAll(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, '-')
    .replaceAll(/^-+|-+$/g, '')
}

/** Splits `---\n…\n---\nbody` into parsed frontmatter and the remaining body. */
function splitFrontmatter(raw, file) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw)
  if (!match) {
    return { body: raw, data: {} }
  }
  try {
    return { body: raw.slice(match[0].length), data: parseYaml(match[1]) ?? {} }
  } catch (error) {
    warn(`${file}: unreadable frontmatter (${error.message}); treated as having none`)
    return { body: raw.slice(match[0].length), data: {} }
  }
}

async function walk(dir, files = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) {
        await walk(path.join(dir, entry.name), files)
      }
    } else if (entry.name.endsWith('.md') && !entry.name.endsWith('.excalidraw.md')) {
      files.push(path.join(dir, entry.name))
    }
  }
  return files
}

/**
 * Splits a body into code, markup and prose.
 *
 * Velite compiles these files as MDX, where `{` opens an expression and `<`
 * opens a tag — both of which appear in ordinary prose and would fail the
 * build. Escaping has to skip code (where they are already literal) and real
 * tags (where they are meant), so the body is tokenised before anything is
 * rewritten.
 */
const VOID_ELEMENTS = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'source',
  'track',
  'wbr'
])

/**
 * Decides whether `<…>` is markup the author meant, or prose.
 *
 * `Array<string>` and `Box<T>` read as tags to a naive matcher, and MDX then
 * fails the build looking for a closing tag that was never prose to begin with.
 * An opening tag therefore only counts as markup when it is closed later on —
 * which is what separates a real `<div>` from a generic in a sentence.
 */
function isMarkup(tag, body, at) {
  if (tag.startsWith('<!--')) {
    return true
  }
  const match = /^<(\/?)([A-Za-z][\w.-]*)([^>]*?)(\/?)>$/.exec(tag)
  if (!match) {
    return false
  }
  const [, closing, name, , selfClosing] = match
  if (closing || selfClosing || VOID_ELEMENTS.has(name.toLowerCase())) {
    return true
  }
  return body.slice(at + tag.length).includes(`</${name}>`)
}

function segment(body) {
  const pattern =
    /(```[\s\S]*?(?:```|$)|~~~[\s\S]*?(?:~~~|$)|`[^`\n]*`|<!--[\s\S]*?-->|<\/?[A-Za-z][\w.-]*(?:\s[^<>]*?)?\/?>)/g
  const segments = []
  let last = 0

  for (const match of body.matchAll(pattern)) {
    const verbatim = match[0].startsWith('<') ? isMarkup(match[0], body, match.index) : true
    if (!verbatim) {
      continue
    }
    if (match.index > last) {
      segments.push({ type: 'text', value: body.slice(last, match.index) })
    }
    segments.push({ type: 'verbatim', value: match[0] })
    last = match.index + match[0].length
  }
  segments.push({ type: 'text', value: body.slice(last) })
  return segments
}

/** Obsidian syntax with no MDX equivalent, degraded to plain markdown. */
function degradeObsidianSyntax(text) {
  return (
    text
      // `%%comment%%` is editor-only and must never reach the site.
      .replaceAll(/%%[\s\S]*?%%/g, '')
      // `> [!note] Title` -> a blockquote with a bolded lead, keeping the prose.
      .replaceAll(/^(\s*>\s*)\[!\w+\][-+]?\s*(.*)$/gm, (_, quote, title) =>
        title ? `${quote}**${title}**` : quote.trimEnd()
      )
      // Trailing `^block-id` anchors address vault blocks and mean nothing here.
      .replaceAll(/[ \t]*\^[\w-]+[ \t]*$/gm, '')
  )
}

/**
 * Escapes what MDX would otherwise read as an expression or a tag.
 *
 * Every `<` reaching here is prose, because `segment()` has already set real
 * markup aside — so all of them are escaped rather than guessed at.
 */
function escapeMdx(text) {
  return text.replaceAll(/[{}]/g, String.raw`\$&`).replaceAll('<', String.raw`\<`)
}

/** `==highlight==` has no markdown form; `<mark>` is the honest equivalent. */
function addHighlights(text) {
  return text.replaceAll(/==([^=\n]+)==/g, '<mark>$1</mark>')
}

/**
 * Resolves `[[Target#heading|label]]` against the vault index.
 *
 * A link to a published note becomes a site link. A link to an unpublished one
 * becomes its label as plain text: the alternative is a dead URL that also
 * discloses the title of a private note.
 */
function resolveWikilinks(text, index, source) {
  return text.replaceAll(/\[\[([^\]|#]+)(#[^\]|]+)?(?:\|([^\]]+))?\]\]/g, (_, target, heading, label) => {
    const name = target.trim()
    const text_ = (label ?? name.split('/').pop()).trim()
    const note = index.get(name.toLowerCase()) ?? index.get(name.split('/').pop().toLowerCase())

    if (!note) {
      warn(`${source}: [[${name}]] matches no note in the vault; left as text`)
      return text_
    }
    if (!note.permalink) {
      return text_
    }
    return `[${text_}](${note.permalink}${heading ? `#${slugify(heading.slice(1))}` : ''})`
  })
}

/**
 * Copies embedded attachments into `public/images/vault/<slug>/` and returns a
 * map of the original embed to its replacement markup.
 */
async function resolveEmbeds(body, note, index, attachments) {
  const replacements = new Map()

  for (const match of body.matchAll(/!\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g)) {
    const [embed, target, alt] = match
    const name = target.trim()

    if (/\.(?:png|jpe?g|gif|svg|webp|avif)$/i.test(name)) {
      const source = attachments.get(name.toLowerCase()) ?? attachments.get(path.basename(name).toLowerCase())
      if (!source) {
        warn(`${note.source}: embedded image "${name}" is not in the vault; dropped`)
        replacements.set(embed, '')
        continue
      }
      const file = path.basename(source)
      await mkdir(path.join(ASSETS, note.slug), { recursive: true })
      await cp(source, path.join(ASSETS, note.slug, file))
      replacements.set(embed, `![${alt?.trim() ?? ''}](${ASSETS_URL}/${note.slug}/${encodeURIComponent(file)})`)
      continue
    }

    // A transcluded note is not inlined: it would duplicate content that has
    // its own page, or splice in a private note. It degrades to a link.
    const linked = index.get(name.toLowerCase())
    replacements.set(embed, linked?.permalink ? `[${linked.title}](${linked.permalink})` : '')
    warn(`${note.source}: embed of "${name}" became ${linked?.permalink ? 'a link' : 'nothing'}; MDX cannot transclude`)
  }
  return replacements
}

/** Every non-note file in the vault, keyed by lowercased basename. */
async function indexAttachments(dir, found = new Map()) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!['.obsidian', '.git', '.trash'].includes(entry.name)) {
        await indexAttachments(path.join(dir, entry.name), found)
      }
    } else if (!entry.name.endsWith('.md')) {
      found.set(entry.name.toLowerCase(), path.join(dir, entry.name))
    }
  }
  return found
}

/** YAML dates round-trip as timestamps; `s.isodate()` wants a plain day. */
function normalizeValue(value) {
  return value instanceof Date ? value.toISOString().slice(0, 10) : value
}

/** Reads every note in the vault and indexes it by name, path and alias. */
async function readVault() {
  const notes = []
  const index = new Map()

  for (const file of await walk(VAULT)) {
    const source = path.relative(VAULT, file)
    const { data, body } = splitFrontmatter(await readFile(file, 'utf8'), source)
    const name = path.basename(file, '.md')
    const collection = data.collection ?? 'notes'
    const published = data.publish === true && collection in COLLECTIONS
    const slug = data.slug ?? slugify(data.title ?? name)

    const note = {
      body,
      collection,
      data,
      locale: data.locale ?? 'en',
      permalink: published ? `/${collection}/${slug}` : undefined,
      published,
      slug,
      source,
      title: data.title ?? name
    }

    if (data.publish === true && !(collection in COLLECTIONS)) {
      warn(`${source}: collection "${collection}" is not one of ${Object.keys(COLLECTIONS).join(', ')}; skipped`)
    }
    notes.push(note)
    for (const key of [name, source.replace(/\.md$/, ''), ...[data.aliases ?? []].flat()]) {
      index.set(String(key).toLowerCase(), note)
    }
  }
  return { index, notes }
}

/** Maps vault frontmatter onto the collection's schema, or explains why it cannot. */
function buildFrontmatter(note) {
  const { fields, required } = COLLECTIONS[note.collection]
  const source = { ...note.data, slug: note.slug, title: note.title }

  // `description` is the habitual Obsidian key; notes call the same thing `excerpt`.
  if (note.collection === 'notes' && source.excerpt === undefined && typeof source.description === 'string') {
    source.excerpt = source.description
  }

  const frontmatter = {}
  for (const field of fields) {
    if (source[field] !== undefined && source[field] !== null) {
      frontmatter[field] = normalizeValue(source[field])
    }
  }

  const missing = required.filter((field) => frontmatter[field] === undefined)
  return { frontmatter, missing }
}

/** Turns one published vault note into the `.mdx` file the site builds from. */
async function render(note, index, attachments) {
  const embeds = await resolveEmbeds(note.body, note, index, attachments)
  const body = segment(note.body)
    .map((part) => {
      if (part.type === 'verbatim') {
        return part.value
      }
      let text = degradeObsidianSyntax(part.value)
      for (const [embed, replacement] of embeds) {
        text = text.replaceAll(embed, replacement)
      }
      return addHighlights(escapeMdx(resolveWikilinks(text, index, note.source)))
    })
    .join('')

  const { frontmatter, missing } = buildFrontmatter(note)
  if (missing.length > 0) {
    throw new Error(`${note.source}: missing required frontmatter for "${note.collection}": ${missing.join(', ')}`)
  }

  // An H1 repeating the title is Obsidian's habit; the page renders its own.
  const trimmed = body.replace(/^\s*#\s+.+\r?\n+/, '').trim()
  return `---\n${stringifyYaml(frontmatter).trimEnd()}\n---\n\n${trimmed}\n`
}

async function readManifest() {
  try {
    return JSON.parse(await readFile(MANIFEST, 'utf8'))
  } catch {
    return {}
  }
}

/**
 * Removes output whose note was unpublished or deleted.
 *
 * Only paths the previous run recorded are considered, so hand-authored `.mdx`
 * living beside imported files is never at risk.
 */
async function prune(previous, current) {
  for (const file of Object.keys(previous)) {
    if (!(file in current)) {
      await rm(path.join(CONTENTS, file), { force: true })
      await rm(path.join(ASSETS, path.basename(file, '.mdx')), { force: true, recursive: true })
      console.log(`[vault] removed ${file}`)
    }
  }
}

async function sync() {
  warnings.length = 0
  const { index, notes } = await readVault()
  const attachments = await indexAttachments(VAULT)
  const published = notes.filter((note) => note.published)
  const manifest = {}
  const errors = []

  for (const note of published) {
    if (!LOCALES.has(note.locale)) {
      errors.push(`${note.source}: locale "${note.locale}" is not one of ${[...LOCALES].join(', ')}`)
      continue
    }
    const file = path.join(note.locale, note.collection, `${note.slug}.mdx`)
    if (manifest[file]) {
      errors.push(`${note.source}: slug "${note.slug}" (${note.locale}) is already taken by ${manifest[file]}`)
      continue
    }
    try {
      const output = path.join(CONTENTS, file)
      await mkdir(path.dirname(output), { recursive: true })
      await writeFile(output, await render(note, index, attachments))
      manifest[file] = note.source
    } catch (error) {
      errors.push(error.message)
    }
  }

  await prune(await readManifest(), manifest)
  await writeFile(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`)

  for (const message of warnings) {
    console.warn(`[vault] warn  ${message}`)
  }
  for (const message of errors) {
    console.error(`[vault] error ${message}`)
  }
  console.log(`[vault] synced ${Object.keys(manifest).length} of ${published.length} published notes`)
  return errors.length
}

async function main() {
  try {
    if (!(await stat(VAULT)).isDirectory()) {
      throw new Error('not a directory')
    }
  } catch {
    throw new Error(`vault not found at ${VAULT}. Set OBSIDIAN_VAULT to override.`)
  }

  const failures = await sync()
  if (!process.argv.includes('--watch')) {
    process.exitCode = failures > 0 ? 1 : 0
    return
  }

  // Velite watches `contents/`, so a write here is enough to reach a running
  // `next dev`. Edits arrive in bursts — a save, then iCloud settling — so the
  // rebuild is debounced rather than run per event.
  console.log('[vault] watching for changes — ^C to stop')
  let timer
  watch(VAULT, { recursive: true }, (_, filename) => {
    if (!filename?.endsWith('.md')) {
      return
    }
    clearTimeout(timer)
    timer = setTimeout(() => void sync().catch((error) => console.error(`[vault] ${error.message}`)), 400)
  })
}

main().catch((error) => {
  console.error('[vault] failed:', error instanceof Error ? error.message : error)
  process.exit(1)
})
