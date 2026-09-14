import { render } from '@testing-library/react'
import { type Graph } from 'schema-dts'
import { describe, expect, it } from 'vitest'

import { JsonLd } from '~/components/atoms/json-ld'

const SELECTOR = 'script[type="application/ld+json"]'

/**
 * React hoists a `<script>` out of the subtree it was rendered in, so the tag
 * lands in the document rather than inside the render container — and it
 * outlives the container Testing Library unmounts. Counting what one render
 * adds is therefore both more accurate than querying the container and safer
 * than deleting nodes React still believes it owns.
 *
 * Reading the document is also closer to what a crawler does: it cares that
 * the tag is in the page, not where in the tree it was written.
 */
function scriptOf(graph: Graph): HTMLScriptElement {
  const before = document.querySelectorAll(SELECTOR).length
  render(<JsonLd graph={graph} />)
  const scripts = document.querySelectorAll<HTMLScriptElement>(SELECTOR)
  expect(scripts).toHaveLength(before + 1)
  return scripts[scripts.length - 1]!
}

describe('JsonLd', () => {
  it('renders one script of the type crawlers look for', () => {
    const script = scriptOf({ '@context': 'https://schema.org', '@graph': [{ '@type': 'WebSite', name: 'Site' }] })
    expect(script.type).toBe('application/ld+json')
  })

  it('emits JSON a parser accepts', () => {
    const graph: Graph = { '@context': 'https://schema.org', '@graph': [{ '@type': 'WebSite', name: 'Site' }] }
    expect(JSON.parse(scriptOf(graph).textContent ?? '')).toStrictEqual(graph)
  })

  it('escapes < so content can never close the script element early', () => {
    const script = scriptOf({
      '@context': 'https://schema.org',
      '@graph': [{ '@type': 'WebSite', name: '</script><img src=x onerror=alert(1)>' }]
    })
    expect(script.textContent).not.toContain('<')
    expect(script.textContent).toContain(String.raw`\u003c/script`)
  })

  it('keeps the escaped payload readable as the original string', () => {
    const name = 'a < b'
    const parsed = JSON.parse(
      scriptOf({ '@context': 'https://schema.org', '@graph': [{ '@type': 'WebSite', name }] }).textContent ?? ''
    )
    expect(parsed['@graph'][0].name).toBe(name)
  })

  it('ships no executable script', () => {
    const before = document.querySelectorAll('script[src]').length
    render(<JsonLd graph={{ '@context': 'https://schema.org', '@graph': [{ '@type': 'WebSite', name: 'Site' }] }} />)
    expect(document.querySelectorAll('script[src]')).toHaveLength(before)
  })
})
