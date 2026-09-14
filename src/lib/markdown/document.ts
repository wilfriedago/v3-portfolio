/**
 * Assembling a Markdown document.
 *
 * Nothing here knows what the site contains — these are the few shapes every
 * representation is built from, kept in one place so that spacing, escaping and
 * list punctuation are decided once rather than per document.
 *
 * The output is plain CommonMark. No frontmatter: a reader that wants the
 * structured form has JSON-LD on the HTML page, and duplicating the metadata
 * into YAML here would be the third copy of the same facts.
 */

/** A block that may not be worth emitting — an empty list, an absent field. */
type Block = string | false | undefined | null

/**
 * Joins blocks with exactly one blank line between them.
 *
 * Callers pass `condition && block`, so the filter is what lets a document be
 * written as a flat list of optional sections instead of a chain of pushes.
 */
export function blocks(...parts: Block[]): string {
  return parts.filter((part): part is string => typeof part === 'string' && part.trim() !== '').join('\n\n')
}

export function heading(level: 1 | 2 | 3, text: string): string {
  return `${'#'.repeat(level)} ${text}`
}

/** Wraps hard-wrapped prose back onto one line per paragraph. */
function collapse(text: string): string {
  return text.replaceAll(/\s+/g, ' ').trim()
}

/**
 * The summary line under an H1, as llms.txt specifies it for its own file and
 * as the page representations follow for consistency.
 */
export function quote(text: string): string {
  return `> ${collapse(text)}`
}

export function bullets(items: readonly string[]): string {
  return items.map((item) => `- ${item}`).join('\n')
}

/**
 * `[label](href)`, with the two characters that would break the syntax escaped.
 *
 * Titles come from content and translations, so a bracket in one is a question
 * of when rather than whether.
 */
export function link(label: string, href: string): string {
  return `[${label.replaceAll('[', String.raw`\[`).replaceAll(']', String.raw`\]`)}](${href})`
}

/**
 * A labelled fact, as `**Label:** value`.
 *
 * A definition list rather than a table: tables are noise to read as plain text
 * and gain nothing when every row is one short value.
 */
export function facts(rows: readonly (readonly [string, string | undefined])[]): string {
  return bullets(
    rows
      .filter((row): row is readonly [string, string] => typeof row[1] === 'string' && row[1].trim() !== '')
      .map(([label, value]) => `**${label}:** ${collapse(value)}`)
  )
}

/**
 * Normalises a finished document: no trailing spaces, at most one blank line in
 * a row, exactly one newline at the end.
 *
 * Content bodies arrive hard-wrapped from MDX files and the composed sections
 * around them are assembled by hand, so the seams are where stray blank lines
 * appear. Doing it once at the end is cheaper than being careful everywhere.
 */
export function document(...parts: Block[]): string {
  return `${blocks(...parts)
    .replaceAll(/[ \t]+$/gm, '')
    .replaceAll(/\n{3,}/g, '\n\n')
    .trim()}\n`
}
