import { type ReactNode } from 'react'

import * as stylex from '@stylexjs/stylex'
import { ArrowRightIcon, ArrowUpRightIcon } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'

import { Button } from '~/components/atoms/button'
import { Container } from '~/components/atoms/container'
import { PhotoFrame } from '~/components/atoms/photo-frame'
import { StatusCard } from '~/components/molecules/status-card'

import { resumeUrl, site } from '~/config/site'
import { Link } from '~/i18n/navigation'
import { type Note } from '~/lib/content'
import { icon } from '~/styles/icon'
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
const richTags = { strong: (chunks: ReactNode) => <strong>{chunks}</strong> },
  styles = stylex.create({
    accent: {
      color: color.accent
    },
    ctas: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: space.x3,
      marginBottom: space.x8
    },
    description: {
      color: color.fgMuted,
      fontSize: fontSize.lg,
      marginBottom: space.x8,
      maxWidth: '52ch'
    },
    eyebrow: {
      color: color.accent,
      fontFamily: font.mono,
      fontSize: fontSize.xs,
      letterSpacing: letterSpacing.wider,
      marginBottom: space.x5,
      textTransform: 'uppercase'
    },
    grid: {
      alignItems: 'start',
      display: 'grid',
      gap: { default: space.x16, [media.md]: space.x12 },
      gridTemplateColumns: { default: '1.5fr 1fr', [media.md]: '1fr' }
    },
    hero: {
      paddingBottom: { default: space.x20, [media.md]: space.x12 },
      paddingTop: { default: space.x24, [media.md]: space.x16 },
      position: 'relative'
    },
    latest: {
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
    right: {
      display: 'flex',
      flexDirection: 'column',
      gap: space.x6,
      justifySelf: { default: 'end', [media.md]: 'start' },
      maxWidth: layout.proseWidth
    },
    role: {
      color: color.fg,
      fontSize: { default: fontSize.xl, [media.sm]: fontSize.lg },
      lineHeight: lineHeight.snug,
      marginBottom: space.x5,
      maxWidth: '34ch'
    },
    title: {
      color: color.fg,
      fontFamily: font.display,
      fontSize: { default: 'clamp(40px, 7vw, 72px)' },
      fontWeight: fontWeight.regular,
      letterSpacing: letterSpacing.tighter,
      lineHeight: lineHeight.tight,
      marginBottom: space.x6
    }
  })

interface HeroProps {
  /** The most recent post, surfaced as a "Latest:" link. Passed in by the page. */
  latest?: Note
}

export function Hero({ latest }: HeroProps) {
  const t = useTranslations('hero'),
    locale = useLocale(),
    tHome = useTranslations('home')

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
                <ArrowUpRightIcon aria-hidden="true" {...stylex.props(icon.inline)} />
              </Button>
              <Button href={`mailto:${site.email}`} external variant="secondary">
                {t('getInTouch')}
              </Button>
            </div>

            {latest && (
              <Link href={latest.permalink} {...stylex.props(styles.latest)}>
                {tHome('latest', { title: latest.title })}
                <ArrowRightIcon aria-hidden="true" {...stylex.props(icon.inline)} />
              </Link>
            )}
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
