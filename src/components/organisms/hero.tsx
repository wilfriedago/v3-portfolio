import * as stylex from '@stylexjs/stylex'
import { useLocale, useTranslations } from 'next-intl'

import { Button } from '~/components/atoms/button'
import { Icon } from '~/components/atoms/icon'
import type { ReactNode } from 'react'
import { Link } from '~/i18n/navigation'

import { Container } from '~/components/atoms/container'
import { PhotoFrame } from '~/components/atoms/photo-frame'
import { StatusCard } from '~/components/molecules/status-card'
import { resumeUrl, site } from '~/config/site'
import type { Writing } from '~/lib/content'
import { media } from '~/styles/media.stylex'
import {
  color,
  font,
  fontSize,
  fontWeight,
  layout,
  letterSpacing,
  lineHeight,
  motion,
  space
} from '~/styles/tokens.stylex'

/** Tag handlers for `t.rich`, defined once rather than per render. */
const richTags = { strong: (chunks: ReactNode) => <strong>{chunks}</strong> }

const styles = stylex.create({
  hero: {
    position: 'relative',
    paddingTop: { default: space.x24, [media.md]: space.x16 },
    paddingBottom: { default: space.x20, [media.md]: space.x12 }
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: { default: '1.5fr 1fr', [media.md]: '1fr' },
    gap: { default: space.x16, [media.md]: space.x12 },
    alignItems: 'start'
  },
  eyebrow: {
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    letterSpacing: letterSpacing.wider,
    textTransform: 'uppercase',
    color: color.accent,
    marginBottom: space.x5
  },
  title: {
    fontFamily: font.display,
    fontSize: { default: 'clamp(40px, 7vw, 72px)' },
    fontWeight: fontWeight.regular,
    lineHeight: lineHeight.tight,
    letterSpacing: letterSpacing.tighter,
    color: color.fg,
    marginBottom: space.x6
  },
  accent: {
    color: color.accent
  },
  role: {
    fontSize: { default: fontSize.xl, [media.sm]: fontSize.lg },
    lineHeight: lineHeight.snug,
    color: color.fg,
    maxWidth: '34ch',
    marginBottom: space.x5
  },
  description: {
    fontSize: fontSize.lg,
    color: color.fgMuted,
    maxWidth: '52ch',
    marginBottom: space.x8
  },
  ctas: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: space.x3,
    marginBottom: space.x8
  },
  latest: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: space.x2,
    fontFamily: font.mono,
    fontSize: fontSize.sm,
    color: { default: color.fgMuted, ':hover': color.accent },
    transitionProperty: 'color',
    transitionDuration: motion.fast,
    transitionTimingFunction: motion.ease
  },
  right: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.x6,
    justifySelf: { default: 'end', [media.md]: 'start' },
    maxWidth: layout.proseWidth
  }
})

interface HeroProps {
  /** The most recent post, surfaced as a "Latest:" link. Passed in by the page. */
  latest?: Writing
}

export function Hero({ latest }: HeroProps) {
  const t = useTranslations('hero')
  const locale = useLocale()
  const tHome = useTranslations('home')

  return (
    <section aria-labelledby="hero-title" {...stylex.props(styles.hero)}>
      <Container>
        <div {...stylex.props(styles.grid)}>
          <div>
            <p {...stylex.props(styles.eyebrow)}>
              {site.role} · {site.location}
            </p>
            <h1 id="hero-title" {...stylex.props(styles.title)}>
              {site.name}
            </h1>
            {/* TODO(wilfried): your pitch lives in messages/*.json under `hero`. */}
            <p {...stylex.props(styles.role)}>{t.rich('roleLine', richTags)}</p>
            <p {...stylex.props(styles.description)}>{t('description')}</p>

            <div {...stylex.props(styles.ctas)}>
              <Button href={resumeUrl(locale)} external variant="primary">
                {t('viewResume')}
                <Icon name="arrowUpRight" />
              </Button>
              <Button href={`mailto:${site.email}`} external variant="secondary">
                {t('getInTouch')}
              </Button>
            </div>

            {latest ? (
              <Link href={latest.permalink} {...stylex.props(styles.latest)}>
                {tHome('latest', { title: latest.title })} <span aria-hidden="true">→</span>
              </Link>
            ) : null}
          </div>

          <div {...stylex.props(styles.right)}>
            <PhotoFrame placeholder={t('photoPlaceholder')} />
            {/* TODO(wilfried): hero.currentlyBody in messages/*.json. */}
            <StatusCard label={t('currently')}>{t('currentlyBody')}</StatusCard>
          </div>
        </div>
      </Container>
    </section>
  )
}
