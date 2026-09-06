import * as stylex from '@stylexjs/stylex'
import { Link } from '~/i18n/navigation'

import { color, font, fontSize, motion, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  link: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: space.x2,
    marginBottom: space.x10,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    color: { default: color.textTertiary, ':hover': color.accent },
    transitionProperty: 'color',
    transitionDuration: motion.fast,
    transitionTimingFunction: motion.ease
  }
})

/** "← All writing", at the top of every detail page. */
export function BackLink({ href, children }: { href: string; children: string }) {
  return (
    <Link href={href} {...stylex.props(styles.link)}>
      <span aria-hidden="true">←</span> {children}
    </Link>
  )
}
