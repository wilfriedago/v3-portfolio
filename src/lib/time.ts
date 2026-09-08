/**
 * "2 days ago", in the reader's language.
 *
 * Its own module rather than sitting beside `formatDate` in `lib/content`,
 * which imports the whole compiled content layer — a date formatter should not
 * drag every essay in with it.
 */

const MINUTE = 60
const HOUR = 3600
const DAY = 86_400
const WEEK = 604_800
const MONTH = 2_629_800

/** Largest unit that still describes the gap, so nothing reads "34 days ago". */
function unit(seconds: number): [Intl.RelativeTimeFormatUnit, number] {
  if (seconds < MINUTE) {
    return ['second', seconds]
  }
  if (seconds < HOUR) {
    return ['minute', seconds / MINUTE]
  }
  if (seconds < DAY) {
    return ['hour', seconds / HOUR]
  }
  if (seconds < WEEK) {
    return ['day', seconds / DAY]
  }
  if (seconds < MONTH) {
    return ['week', seconds / WEEK]
  }
  return ['month', seconds / MONTH]
}

export function relativeTime(iso: string, locale: string, now = Date.now()): string {
  const elapsed = Math.max(0, (now - new Date(iso).getTime()) / 1000)
  const [name, value] = unit(elapsed)

  // `numeric: 'auto'` is what turns "1 day ago" into "yesterday".
  return new Intl.RelativeTimeFormat(locale, { numeric: 'auto', style: 'long' }).format(-Math.round(value), name)
}
