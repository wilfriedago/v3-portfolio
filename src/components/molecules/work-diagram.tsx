import { Fragment } from 'react'

import * as stylex from '@stylexjs/stylex'
import { ArrowRightIcon } from 'lucide-react'

import { icon } from '~/styles/icon'
import { color, font, fontSize, radius, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  caption: {
    borderColor: color.border,
    borderRadius: radius.sm,
    borderStyle: 'dashed',
    borderWidth: '1px',
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs4,
    marginTop: space.x1,
    paddingBlock: space.x2,
    paddingInline: space.x3,
    textAlign: 'center'
  },
  diagram: {
    alignItems: 'center',
    display: 'flex',
    flexDirection: 'column',
    gap: space.x3,
    width: '100%'
  },
  flow: {
    alignItems: 'center',
    display: 'flex',
    flexWrap: 'wrap',
    fontFamily: font.mono,
    fontSize: fontSize.xs3,
    gap: space.x2,
    justifyContent: 'center'
  },
  node: {
    backgroundColor: color.accentSurface,
    borderColor: color.accentBorder,
    borderRadius: radius.sm,
    borderStyle: 'solid',
    borderWidth: '1px',
    color: color.accent,
    paddingBlock: space.x1,
    paddingInline: space.x2,
    whiteSpace: 'nowrap'
  },
  separator: {
    color: color.fgSubtle
  }
})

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
