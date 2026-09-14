import { Fragment } from 'react'
import { type ReactNode } from 'react'

import * as stylex from '@stylexjs/stylex'
import { ArrowDownIcon, ArrowRightIcon } from 'lucide-react'

import { icon } from '~/styles/icon'

import styles from './mdx-diagrams.styles'

/**
 * Diagram primitives for MDX essays. Import the ones a post needs at the top of
 * its `.mdx` file:
 *
 *   import { FlowDiagram, LayerDiagram } from '../../src/components/mdx-diagrams';
 *
 * They are deliberately plain: boxes, rules and monospace labels that read the
 * same on any screen and need no runtime graphics library.
 */

type Direction = 'horizontal' | 'vertical'

interface DiagramFigureProps {
  children: ReactNode
  caption?: string
}

function DiagramFigure({ children, caption }: DiagramFigureProps) {
  return (
    <figure {...stylex.props(styles.figure)}>
      {children}
      {caption && <figcaption {...stylex.props(styles.caption)}>{caption}</figcaption>}
    </figure>
  )
}

export interface FlowDiagramProps {
  nodes: string[]
  direction?: Direction
  caption?: string
}

/** A → B → C. The workhorse. */
export function FlowDiagram({ nodes, direction = 'horizontal', caption }: FlowDiagramProps) {
  return (
    <DiagramFigure caption={caption}>
      <div {...stylex.props(styles.flow, direction === 'vertical' && styles.flowVertical)}>
        {nodes.map((node, index) => (
          <Fragment key={`${node}-${index}`}>
            <span {...stylex.props(styles.node)}>{node}</span>
            {index < nodes.length - 1 && (
              <span aria-hidden="true" {...stylex.props(styles.arrow)}>
                {direction === 'vertical' ? (
                  <ArrowDownIcon {...stylex.props(icon.inline)} />
                ) : (
                  <ArrowRightIcon {...stylex.props(icon.inline)} />
                )}
              </span>
            )}
          </Fragment>
        ))}
      </div>
    </DiagramFigure>
  )
}

export interface LoopDiagramProps {
  steps: string[]
  decision: string
  yes: string
  no: string
  caption?: string
}

/** Numbered steps beside the branch that decides whether they repeat. */
export function LoopDiagram({ steps, decision, yes, no, caption }: LoopDiagramProps) {
  return (
    <DiagramFigure caption={caption}>
      <div {...stylex.props(styles.loopGrid)}>
        <div {...stylex.props(styles.loopSteps)}>
          {steps.map((step, index) => (
            <div key={`${step}-${index}`} {...stylex.props(styles.loopStep)}>
              <span {...stylex.props(styles.stepNumber)}>{index + 1}</span>
              <span {...stylex.props(styles.node)}>{step}</span>
            </div>
          ))}
        </div>
        <div {...stylex.props(styles.loopDecision)}>
          <p {...stylex.props(styles.decisionTitle)}>{decision}</p>
          <p {...stylex.props(styles.decisionMeta)}>yes: {yes}</p>
          <p {...stylex.props(styles.decisionMeta)}>no: {no}</p>
        </div>
      </div>
    </DiagramFigure>
  )
}

export interface HubItem {
  title: string
  body?: string
}

export interface HubDiagramProps {
  left: HubItem
  center: string
  right: HubItem[]
  caption?: string
}

/** One thing in the middle that many things route through. */
export function HubDiagram({ left, center, right, caption }: HubDiagramProps) {
  return (
    <DiagramFigure caption={caption}>
      <div {...stylex.props(styles.hub)}>
        <div {...stylex.props(styles.hubColumn)}>
          <div {...stylex.props(styles.hubItem)}>
            <p {...stylex.props(styles.hubTitle)}>{left.title}</p>
            {left.body && <p {...stylex.props(styles.hubBody)}>{left.body}</p>}
          </div>
        </div>
        <div {...stylex.props(styles.hubCenter)}>{center}</div>
        <div {...stylex.props(styles.hubColumn)}>
          {right.map((item) => (
            <div key={item.title} {...stylex.props(styles.hubItem)}>
              <p {...stylex.props(styles.hubTitle)}>{item.title}</p>
              {item.body && <p {...stylex.props(styles.hubBody)}>{item.body}</p>}
            </div>
          ))}
        </div>
      </div>
    </DiagramFigure>
  )
}

export interface SequenceEvent {
  side: 'left' | 'right'
  label: string
}

export interface SequenceDiagramProps {
  leftTitle: string
  rightTitle: string
  events: SequenceEvent[]
  caption?: string
}

/** Two lanes exchanging messages, in order. */
export function SequenceDiagram({ leftTitle, rightTitle, events, caption }: SequenceDiagramProps) {
  const lanes = [
    { side: 'left' as const, title: leftTitle },
    { side: 'right' as const, title: rightTitle }
  ]

  return (
    <DiagramFigure caption={caption}>
      <div {...stylex.props(styles.sequence)}>
        {lanes.map((lane) => (
          <div key={lane.side} {...stylex.props(styles.lane)}>
            <p {...stylex.props(styles.laneTitle)}>{lane.title}</p>
            {events.map((event, index) =>
              event.side === lane.side ? (
                <div key={`${event.label}-${index}`} {...stylex.props(styles.event)}>
                  {event.label}
                </div>
              ) : (
                // Keeps both lanes on the same rows so events line up.
                <span key={`spacer-${index}`} {...stylex.props(styles.eventSpacer)} />
              )
            )}
          </div>
        ))}
      </div>
    </DiagramFigure>
  )
}

export interface LayerGroup {
  title: string
  items: string[]
}

export interface LayerDiagramProps {
  groups: LayerGroup[]
  caption?: string
}

/** A stack: each band is a tier, the chips inside are what lives there. */
export function LayerDiagram({ groups, caption }: LayerDiagramProps) {
  return (
    <DiagramFigure caption={caption}>
      <div {...stylex.props(styles.layers)}>
        {groups.map((group) => (
          <section key={group.title} aria-label={group.title} {...stylex.props(styles.layer)}>
            <h4 {...stylex.props(styles.layerTitle)}>{group.title}</h4>
            <ul {...stylex.props(styles.layerItems)}>
              {group.items.map((item) => (
                <li key={item} {...stylex.props(styles.node)}>
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </DiagramFigure>
  )
}

export interface ComparisonColumn {
  title: string
  eyebrow?: string
  items: string[]
}

export interface ComparisonDiagramProps {
  left: ComparisonColumn
  right: ComparisonColumn
  caption?: string
}

/** Before and after, or theirs and ours. The right column is the emphasised one. */
export function ComparisonDiagram({ left, right, caption }: ComparisonDiagramProps) {
  return (
    <DiagramFigure caption={caption}>
      <div {...stylex.props(styles.comparison)}>
        {[left, right].map((column, index) => (
          <section
            key={column.title}
            aria-label={column.title}
            {...stylex.props(styles.comparisonColumn, index === 1 && styles.comparisonStrong)}
          >
            {column.eyebrow && <p {...stylex.props(styles.comparisonEyebrow)}>{column.eyebrow}</p>}
            <h4 {...stylex.props(styles.comparisonTitle)}>{column.title}</h4>
            <ul {...stylex.props(styles.comparisonItems)}>
              {column.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </DiagramFigure>
  )
}

export interface TimelineStep {
  title: string
  body: string
}

export interface TimelineDiagramProps {
  steps: TimelineStep[]
  caption?: string
}

/** Ordered steps with room to explain each one. */
export function TimelineDiagram({ steps, caption }: TimelineDiagramProps) {
  return (
    <DiagramFigure caption={caption}>
      <ol {...stylex.props(styles.timeline)}>
        {steps.map((step, index) => (
          <li key={step.title} {...stylex.props(styles.timelineStep)}>
            <span {...stylex.props(styles.timelineMarker)}>{index + 1}</span>
            <div>
              <h4 {...stylex.props(styles.timelineTitle)}>{step.title}</h4>
              <p {...stylex.props(styles.timelineBody)}>{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </DiagramFigure>
  )
}
