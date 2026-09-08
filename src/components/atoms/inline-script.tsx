'use client'

interface InlineScriptProps {
  html: string
}

/**
 * A script that runs once, while the browser parses the document.
 *
 * A `<script>` React renders only executes when the browser parses it out of
 * the server's HTML. Whenever React creates the element itself instead — Strict
 * Mode's development remount, a hydration recovery — the browser will not run
 * it, and React logs a console error about that. Rendering the client-side pass
 * as `text/plain` says the miss is deliberate: the script has already run
 * during parsing, and this element is inert from there on.
 *
 * `suppressHydrationWarning` covers the resulting `type` mismatch, which is the
 * point rather than a bug.
 */
export function InlineScript({ html }: InlineScriptProps) {
  return (
    <script
      suppressHydrationWarning
      type={typeof document === 'undefined' ? 'text/javascript' : 'text/plain'}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
