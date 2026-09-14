import * as stylex from '@stylexjs/stylex'
import { getTranslations } from 'next-intl/server'

import { getCodingWeek } from '~/lib/wakatime'

import styles from './coding-activity.styles'

/**
 * The week's languages, from WakaTime.
 *
 * A server component that fetches its own data and renders nothing at all when
 * there is none — no key configured, or the API unreachable. That keeps the
 * decision in one place: the page below can mount this unconditionally without
 * knowing whether the integration is set up.
 *
 * The bars are decorative. Every figure they encode is also written out beside
 * them, so nothing here needs a `role="meter"` or a hidden label.
 */
export async function CodingActivity() {
  const week = await getCodingWeek()

  if (!week || week.languages.length === 0) {
    return null
  }

  const t = await getTranslations('activity')

  return (
    <div>
      <ul {...stylex.props(styles.list)}>
        {week.languages.map((language) => (
          <li key={language.name} {...stylex.props(styles.language)}>
            <span {...stylex.props(styles.name)}>{language.name}</span>
            <span {...stylex.props(styles.percent)}>{Math.round(language.percent)}%</span>
            <span aria-hidden="true" {...stylex.props(styles.bar)}>
              <span {...stylex.props(styles.fill(language.percent))} />
            </span>
          </li>
        ))}
      </ul>

      <p {...stylex.props(styles.footer)}>
        {t('thisWeek', { total: week.total })}
        {week.dailyAverage && ` · ${t('dailyAverage', { average: week.dailyAverage })}`}
      </p>

      {!week.upToDate && <p {...stylex.props(styles.stale)}>{t('stale')}</p>}
    </div>
  )
}
