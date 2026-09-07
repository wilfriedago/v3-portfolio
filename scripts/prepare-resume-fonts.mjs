import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'

import { decompress } from 'wawoff2'

/**
 * Typst reads TTF/OTF; every modern npm font package ships woff2 only.
 *
 * This decompresses the faces the resume needs out of node_modules into a
 * gitignored cache, so the fonts stay dependency-managed and versioned by the
 * lockfile without a single font file being committed to the repository.
 *
 * Run via `pnpm resume:fonts`; the resume build depends on it.
 */

const require = createRequire(import.meta.url),
  OUT_DIR = path.resolve('.fonts'),
  /** Package + the faces to take from it. A prefix match keeps this terse. */
  SOURCES = [
    {
      faces: ['latin-400-normal', 'latin-400-italic', 'latin-500-normal', 'latin-600-normal'],
      pkg: '@fontsource/ibm-plex-sans'
    },
    { faces: ['latin-400-normal', 'latin-400-italic', 'latin-500-normal'], pkg: '@fontsource/ibm-plex-serif' },
    { faces: ['latin-400-normal', 'latin-500-normal'], pkg: '@fontsource/ibm-plex-mono' }
  ]

/** Resolves a package's directory without importing it. */
function packageDir(pkg) {
  return path.dirname(require.resolve(`${pkg}/package.json`))
}

async function convert(sourcePath, outputPath) {
  const woff2 = await readFile(sourcePath),
    ttf = await decompress(woff2)
  await writeFile(outputPath, ttf)
  return outputPath
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true })
  const written = []

  for (const { pkg, faces } of SOURCES) {
    const filesDir = path.join(packageDir(pkg), 'files'),
      available = await readdir(filesDir)

    for (const face of faces) {
      const match = available.find((f) => f.endsWith(`${face}.woff2`))
      if (!match) {
        throw new Error(`[fonts] ${pkg} has no face "${face}". Available: ${available.slice(0, 5).join(', ')}…`)
      }
      written.push(await convert(path.join(filesDir, match), path.join(OUT_DIR, match.replace(/\.woff2$/, '.ttf'))))
    }
  }

  // Font Awesome keeps its faces in webfonts/ rather than files/.
  const faDir = path.join(packageDir('@fortawesome/fontawesome-free'), 'webfonts')
  for (const file of await readdir(faDir)) {
    if (!file.endsWith('.woff2') || file.includes('v4compatibility')) {
      continue
    }
    written.push(await convert(path.join(faDir, file), path.join(OUT_DIR, file.replace(/\.woff2$/, '.ttf'))))
  }

  console.log(`[fonts] wrote ${written.length} TTF files to ${path.relative(process.cwd(), OUT_DIR)}/`)
}

main().catch((error) => {
  console.error('[fonts] failed:', error instanceof Error ? error.message : error)
  process.exit(1)
})
