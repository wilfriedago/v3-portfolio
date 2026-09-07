import  { type ReactNode } from 'react'

interface ProseProps {
  children: ReactNode
}

/**
 * Wraps rendered MDX. The styling lives in `src/styles/prose.css` rather than
 * StyleX: MDX emits bare `h2`/`p`/`pre` elements that no component touches, and
 * StyleX has no descendant selector by design.
 */
export function Prose({ children }: ProseProps) {
  return <div className="prose">{children}</div>
}
