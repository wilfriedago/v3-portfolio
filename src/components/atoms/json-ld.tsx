import { type Graph } from 'schema-dts'

interface JsonLdProps {
  graph: Graph
}

/**
 * Renders one page's structured data.
 *
 * A plain `<script>` rather than `next/script`, deliberately. JSON-LD is data,
 * not code: there is nothing to schedule, defer or execute, and Next's own
 * guidance is to emit the tag directly. Routing it through `next/script` moves
 * the graph into the RSC payload and injects it after hydration, which leaves
 * the served HTML with no structured data at all — the tag has to be in the
 * document a crawler is handed, not in the one JavaScript later builds.
 *
 * This is a server component with no client boundary, so the JSON is serialised
 * during the render that produces the HTML — statically, for every page this
 * site prerenders — and no JavaScript ships to do it.
 *
 * `<` is escaped to its unicode form. Everything in the graph is repository
 * content today, but the escape is what makes that a property of the data
 * rather than an assumption: a `</script>` arriving through frontmatter or a
 * translation can never close this element early.
 */
export function JsonLd({ graph }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replaceAll('<', String.raw`\u003c`) }}
    />
  )
}
