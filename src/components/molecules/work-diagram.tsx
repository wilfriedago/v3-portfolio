import { Fragment } from 'react'

import * as stylex from '@stylexjs/stylex'
import { ArrowRightIcon } from 'lucide-react'

import { icon } from '~/styles/icon'

import styles from './work-diagram.styles'

export interface WorkDiagramProps {
  nodes: string[]
  separator?: string
  separators?: string[]
  caption?: string
}

export function WorkDiagram({ nodes, separator, separators, caption }: WorkDiagramProps) {
  if (nodes.length === 0) {
    return null
  }

  return (
    <div aria-hidden="true" {...stylex.props(styles.diagram)}>
      <div {...stylex.props(styles.flow)}>
        {nodes.map((node, index) => (
          <Fragment key={`${node}-${index}`}>
            <span {...stylex.props(styles.node)}>{node}</span>
            {index < nodes.length - 1 && (
              <span {...stylex.props(styles.separator)}>
                {/* Content may supply its own connector; ours is an icon. */}
                {separators?.[index] ?? separator ?? <ArrowRightIcon {...stylex.props(icon.inline)} />}
              </span>
            )}
          </Fragment>
        ))}
      </div>
      {caption && <p {...stylex.props(styles.caption)}>{caption}</p>}
    </div>
  )
}
