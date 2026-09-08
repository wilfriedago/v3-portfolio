import * as stylex from '@stylexjs/stylex'
import { getTranslations } from 'next-intl/server'

import { getCodingWeek } from '~/lib/wakatime'
import { color, font, fontSize, letterSpacing, motion, radius, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  bar: {
    backgroundColor: color.accentSurface,
    borderRadius: radius.full,
    // Under both columns: the name and the figure share the row above it.
    // Split, because StyleX takes no multi-value shorthand.
    gridColumnEnd: '-1',
    gridColumnStart: '1',
    height: '4px',
    overflow: 'hidden'
  },
  /** Dynamic, because the width *is* the datum. */
  fill: (percent: number) => ({
    backgroundColor: color.accent,
    borderRadius: radius.full,
    display: 'block',
    height: '100%',
    transitionDuration: motion.slow,
    transitionProperty: 'width',
    width: `${percent}%`
  }),
  footer: {
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    marginTop: space.x4
  },
  language: {
    display: 'grid',
    gap: space.x2,
    gridTemplateColumns: '1fr max-content',
    placeItems: 'baseline stretch'
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.x3,
    listStyle: 'none',
    margin: 0,
    padding: 0
  },
  name: {
    color: color.fg,
    fontSize: fontSize.sm
  },
  percent: {
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    letterSpacing: letterSpacing.wide
  },
  stale: {
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs3,
    marginTop: space.x2
  }
})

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
