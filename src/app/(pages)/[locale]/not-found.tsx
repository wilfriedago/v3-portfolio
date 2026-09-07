import * as stylex from '@stylexjs/stylex'
import { ArrowRightIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { Container } from '~/components/atoms/container'

import { Link } from '~/i18n/navigation'
import { icon } from '~/styles/icon'
import { color, font, fontSize, fontWeight, letterSpacing, lineHeight, motion, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  actions: { display: 'flex', flexWrap: 'wrap', gap: space.x8 },
  code: {
    color: color.surfaceOverlay,
    fontFamily: font.mono,
    fontSize: 'clamp(64px, 14vw, 140px)',
    lineHeight: lineHeight.tight,
    marginBottom: space.x6
  },
  eyebrow: {
    color: color.accent,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    letterSpacing: letterSpacing.wider,
    marginBottom: space.x4,
    textTransform: 'uppercase'
  },
  link: {
    alignItems: 'center',
    color: { ':hover': color.accent, default: color.fgMuted },
    display: 'inline-flex',
    fontFamily: font.mono,
    fontSize: fontSize.sm,
    gap: space.x2,
    transitionDuration: motion.fast,
    transitionProperty: 'color',
    transitionTimingFunction: motion.ease
  },
  page: { paddingBlock: space.x32 },
  subtitle: { color: color.fgMuted, fontSize: fontSize.lg, marginBottom: space.x10, maxWidth: '52ch' },
  title: {
    color: color.fg,
    fontFamily: font.display,
    fontSize: 'clamp(32px, 6vw, 52px)',
    fontWeight: fontWeight.regular,
    letterSpacing: letterSpacing.tighter,
    lineHeight: lineHeight.tight,
    marginBottom: space.x5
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
            {t('home')} <ArrowRightIcon aria-hidden="true" {...stylex.props(icon.inline)} />
          </Link>
          <Link href="/notes" {...stylex.props(styles.link)}>
            {t('notes')} <ArrowRightIcon aria-hidden="true" {...stylex.props(icon.inline)} />
          </Link>
        </div>
      </Container>
    </section>
  )
}
