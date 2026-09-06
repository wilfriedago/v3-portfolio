import * as stylex from '@stylexjs/stylex'
import { useTranslations } from 'next-intl'
import { Link } from '~/i18n/navigation'

import { Container } from '~/components/container'
import { color, font, fontSize, fontWeight, letterSpacing, lineHeight, motion, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  page: { paddingBlock: space.x32 },
  code: {
    fontFamily: font.mono,
    fontSize: 'clamp(64px, 14vw, 140px)',
    lineHeight: lineHeight.tight,
    color: color.surfaceOverlay,
    marginBottom: space.x6
  },
  eyebrow: {
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    letterSpacing: letterSpacing.wider,
    textTransform: 'uppercase',
    color: color.accent,
    marginBottom: space.x4
  },
  title: {
    fontFamily: font.display,
    fontSize: 'clamp(32px, 6vw, 52px)',
    fontWeight: fontWeight.regular,
    letterSpacing: letterSpacing.tighter,
    lineHeight: lineHeight.tight,
    color: color.text,
    marginBottom: space.x5
  },
  subtitle: { fontSize: fontSize.lg, color: color.textSecondary, maxWidth: '52ch', marginBottom: space.x10 },
  actions: { display: 'flex', flexWrap: 'wrap', gap: space.x8 },
  link: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: space.x2,
    fontFamily: font.mono,
    fontSize: fontSize.sm,
    color: { default: color.textSecondary, ':hover': color.accent },
    transitionProperty: 'color',
    transitionDuration: motion.fast,
    transitionTimingFunction: motion.ease
  }
})

export default function NotFound() {
  const t = useTranslations('notFound')

  return (
    <section {...stylex.props(styles.page)}>
      <Container>
        <p aria-hidden="true" {...stylex.props(styles.code)}>
          404
        </p>
        <p {...stylex.props(styles.eyebrow)}>{t('eyebrow')}</p>
        <h1 {...stylex.props(styles.title)}>{t('title')}</h1>
        <p {...stylex.props(styles.subtitle)}>{t('body')}</p>
        <div {...stylex.props(styles.actions)}>
          <Link href="/" {...stylex.props(styles.link)}>
            {t('home')} <span aria-hidden="true">→</span>
          </Link>
          <Link href="/writing" {...stylex.props(styles.link)}>
            {t('writing')} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </Container>
    </section>
  )
}
