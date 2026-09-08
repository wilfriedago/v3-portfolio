/**
 * The week's coding, from WakaTime.
 *
 * Server-side only: the key is a secret, and the response is cached for a day
 * because a weekly total does not move fast enough to justify a request per
 * visitor. Every failure — no key configured, a bad key, WakaTime down, a
 * shape we do not recognise — returns `null`, and the caller renders nothing.
 * A missing block is a better outcome than a broken page, and this is exactly
 * the sort of thing that is broken for a week before anyone notices, which is
 * why the failure path says so on the server console.
 */

const ENDPOINT = 'https://api.wakatime.com/api/v1/users/current/stats/last_7_days'

/** Long enough that the bars stay readable; the tail is mostly config files. */
const LANGUAGE_COUNT = 4

export interface CodingWeek {
  /** Already humanised by WakaTime, e.g. "12 hrs 30 mins". */
  total: string
  dailyAverage: string
  languages: { name: string; percent: number }[]
  /**
   * WakaTime's own staleness flag. On the free plan a long range is only
   * recomputed on first request, so it can hand back figures it knows are old.
   */
  upToDate: boolean
}

interface WakatimeStats {
  data?: {
    human_readable_total?: string
    human_readable_daily_average?: string
    is_up_to_date?: boolean
    languages?: { name: string; percent: number }[]
  }
}

export async function getCodingWeek(): Promise<CodingWeek | null> {
  const key = process.env.WAKATIME_API_KEY

  if (!key) {
    return null
  }

  try {
    const response = await fetch(ENDPOINT, {
      headers: { Authorization: `Basic ${btoa(key)}` },
      next: { revalidate: 86_400 }
    })

    if (!response.ok) {
      // oxlint-disable-next-line no-console -- a silent integration is a dead one
      console.warn(`WakaTime: ${response.status} ${response.statusText}`)
      return null
    }

    const { data } = (await response.json()) as WakatimeStats

    if (!data?.human_readable_total || !data.languages) {
      return null
    }

    return {
      dailyAverage: data.human_readable_daily_average ?? '',
      languages: data.languages
        .filter((language) => language.percent > 0)
        .slice(0, LANGUAGE_COUNT)
        .map(({ name, percent }) => ({ name, percent })),
      total: data.human_readable_total,
      upToDate: data.is_up_to_date !== false
    }
  } catch (error) {
    // oxlint-disable-next-line no-console -- as above
    console.warn('WakaTime: request failed', error)
    return null
  }
}
