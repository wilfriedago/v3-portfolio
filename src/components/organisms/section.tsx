import { type ReactNode } from 'react'

import * as stylex from '@stylexjs/stylex'

import { Container } from '~/components/atoms/container'
import { Text } from '~/components/atoms/text'

import styles from './section.styles'

interface SectionProps {
  id?: string
  /** The small monospace ordinal shown before the title, e.g. "01". */
  num: string
  title: string
  meta?: string
  children: ReactNode
}

export function Section({ id, num, title, meta, children }: SectionProps) {
  const headingId = id ? `${id}-title` : undefined

  return (
    <section id={id} aria-labelledby={headingId} {...stylex.props(styles.section, styles.reveal)}>
      <Container>
        <div {...stylex.props(styles.header)}>
          <Text variant="heading2" id={headingId} style={styles.title}>
            <Text variant="caption" as="span" style={styles.num}>
              {num}
            </Text>
            {title}
          </Text>
          {meta && (
            <Text variant="caption" as="div" style={styles.meta}>
              {meta}
            </Text>
          )}
        </div>
        {children}
      </Container>
    </section>
  )
}
