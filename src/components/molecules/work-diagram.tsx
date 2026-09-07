import * as stylex from '@stylexjs/stylex'
import { Fragment } from 'react'

import { color, font, fontSize, radius, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  diagram: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: space.x3
  },
  flow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: space.x2,
    fontFamily: font.mono,
    fontSize: fontSize.xs3
  },
  node: {
    paddingBlock: space.x1,
    paddingInline: space.x2,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: color.accentBorder,
    borderRadius: radius.sm,
    backgroundColor: color.accentSurface,
    color: color.accent,
    whiteSpace: 'nowrap'
  },
  separator: {
    color: color.fgSubtle
  },
  caption: {
    marginTop: space.x1,
    paddingBlock: space.x2,
    paddingInline: space.x3,
    borderWidth: '1px',
    borderStyle: 'dashed',
    borderColor: color.border,
    borderRadius: radius.sm,
    fontFamily: font.mono,
    fontSize: fontSize.xs4,
    color: color.fgSubtle,
    textAlign: 'center'
  }
})

export interface WorkDiagramProps {
  nodes: string[]
  separator?: string
  separators?: string[]
  caption?: string
}

/** A compact flow sketch used as the visual on work and project cards. */
export function WorkDiagram({ nodes, separator = '→', separators, caption }: WorkDiagramProps) {
  if (nodes.length === 0) return null

  return (
    <div aria-hidden="true" {...stylex.props(styles.diagram)}>
      <div {...stylex.props(styles.flow)}>
        {nodes.map((node, index) => (
          <Fragment key={`${node}-${index}`}>
            <span {...stylex.props(styles.node)}>{node}</span>
            {index < nodes.length - 1 ? (
              <span {...stylex.props(styles.separator)}>{separators?.[index] ?? separator}</span>
            ) : null}
          </Fragment>
        ))}
      </div>
      {caption ? <p {...stylex.props(styles.caption)}>{caption}</p> : null}
    </div>
  )
}
