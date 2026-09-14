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

import styles from './hero.styles'

interface HeroProps {
  /** The most recent post, surfaced as a "Latest:" link. Passed in by the page. */
  latest?: Note
}

/** Tag handlers for `t.rich`, defined once rather than per render. */
const richTags = { strong: (chunks: ReactNode) => <strong>{chunks}</strong> }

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
            <p {...stylex.props(styles.role)}>{t.rich('roleLine', richTags)}</p>
            <p {...stylex.props(styles.description)}>{t('description')}</p>

            <div {...stylex.props(styles.ctas)}>
              <Button href={resumeUrl(locale)} external variant="primary">
                {t('viewResume')}
                <ArrowUpRightIcon aria-hidden="true" {...stylex.props(icon.inline)} />
              </Button>
              <Button href="/contact" variant="secondary">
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
            <PhotoFrame src={site.portrait} alt={site.name} width={800} height={800} />
            <StatusCard label={t('currently')}>{t('currentlyBody')}</StatusCard>
          </div>
        </div>
      </Container>
    </section>
  )
}
