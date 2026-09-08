import * as runtime from 'react/jsx-runtime'

import { CodeBlock } from '~/components/molecules/code-block'
import * as diagrams from '~/components/organisms/mdx-diagrams'

/**
 * Velite compiles each MDX body to a function body string. Evaluating it with
 * the JSX runtime gives back the component — no MDX bundler plugin, and it
 * works inside a server component, so essays render on the server for crawlers.
 */
type MdxComponent = React.ComponentType<{ components?: Record<string, unknown> }>

/*
 * Building the component from Velite's compiled output is the documented way to
 * render its MDX, and the linter is right that this creates a component during
 * render. It is safe here specifically because the result is stateless and
 * rendered on the server: `code` is build-time output, so there is no state to
 * reset and no client re-render to churn.
 */
// oxlint-disable-next-line react/static-components
function buildMdxComponent(code: string): MdxComponent {
  return new Function(code)({ ...runtime }).default as MdxComponent
}

/**
 * Components an essay can use without importing anything, plus the one element
 * override: every fenced block renders through `CodeBlock`, which adds the copy
 * button. Highlighting is already baked into `code` by Shiki at build time.
 */
const shared = { ...diagrams, pre: CodeBlock }

interface MdxProps {
  code: string
  components?: Record<string, unknown>
}

export function Mdx({ code, components }: MdxProps) {
  const Component = buildMdxComponent(code)
  return <Component components={{ ...shared, ...components }} />
}
