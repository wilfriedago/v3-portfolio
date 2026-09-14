import * as stylex from '@stylexjs/stylex'
import { ArrowRightIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { Container } from '~/components/atoms/container'

import { Link } from '~/i18n/navigation'
import { icon } from '~/styles/icon'

import styles from './not-found-fallback.styles'

/**
 * What a visitor sees at an address that holds nothing.
 *
 * A component rather than markup inside `not-found.tsx`, because there are two
 * routes to this page and they arrive from opposite directions. A page that
 * calls `notFound()` — a work entry whose slug does not exist — renders inside
 * the locale layout and already has the nav, the footer and the reader's own
 * language. A URL that matches no route at all never reaches that layout, so
 * `app/not-found.tsx` has to build a document around this on its own. Both
 * render the same thing, which is the point: the same pattern `error.tsx` and
 * `ErrorFallback` already follow.
 *
 * The `404` itself is `aria-hidden`. It is a piece of typography, and the
 * heading below already says in words what it says in digits — announcing
 * "four hundred and four" first would only delay the sentence that helps.
 *
 * Both links out are locale-aware, so a reader who was on `/fr/…` when they hit
 * nothing is offered `/fr` rather than being quietly moved to English.
 */
export function NotFoundFallback() {
  const t = useTranslations('notFound')

  return (
    <section aria-labelledby="not-found-title" {...stylex.props(styles.page)}>
      <Container>
        <p aria-hidden="true" {...stylex.props(styles.code)}>
          404
        </p>
        <p {...stylex.props(styles.eyebrow)}>{t('eyebrow')}</p>
        <h1 id="not-found-title" {...stylex.props(styles.title)}>
          {t('title')}
        </h1>
        <p {...stylex.props(styles.subtitle)}>{t('body')}</p>
        <nav aria-label={t('eyebrow')} {...stylex.props(styles.actions)}>
          <Link href="/" {...stylex.props(styles.link)}>
            {t('home')} <ArrowRightIcon aria-hidden="true" {...stylex.props(icon.inline)} />
          </Link>
          <Link href="/works" {...stylex.props(styles.link)}>
            {t('works')} <ArrowRightIcon aria-hidden="true" {...stylex.props(icon.inline)} />
          </Link>
          <Link href="/notes" {...stylex.props(styles.link)}>
            {t('notes')} <ArrowRightIcon aria-hidden="true" {...stylex.props(icon.inline)} />
          </Link>
        </nav>
      </Container>
    </section>
  )
}
