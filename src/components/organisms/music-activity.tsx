'use client'

import { useEffect, useState } from 'react'

import * as stylex from '@stylexjs/stylex'
import { useTranslations } from 'next-intl'

import { type PlayingTrack, type Track } from '~/lib/spotify'

import styles from './music-activity.styles'

const ENDPOINT = '/spotify/now-playing'

/** Often enough to feel live, rarely enough that the tab costs nothing. */
const POLL_MS = 30_000

/** How often the bar advances between polls. One second reads as continuous. */
const TICK_MS = 1000

interface Activity {
  playing: PlayingTrack | null
  recent: Track[]
}

type Labels = (key: string, values?: Record<string, string>) => string

/**
 * The cover, linking to the album.
 *
 * Its own link rather than part of a row-wide one: three destinations live in
 * a track line — the track, its album, its artists — and links cannot nest.
 * `title` gives a pointing device its tooltip and `aria-label` gives everyone
 * else the same sentence, so nobody has to guess where a click goes.
 */
function AlbumArt({ track, t, style }: { track: Track; t: Labels; style: stylex.StyleXStyles }) {
  const label = t('openAlbum', { name: track.album.name || track.title })

  if (!track.albumArt) {
    return <span aria-hidden="true" {...stylex.props(style)} />
  }

  const image = <img src={track.albumArt.url} alt="" loading="lazy" decoding="async" {...stylex.props(style)} />

  if (!track.album.url) {
    return image
  }

  return (
    <a
      href={track.album.url}
      target="_blank"
      rel="noreferrer"
      title={label}
      aria-label={label}
      {...stylex.props(styles.artLink)}
    >
      {image}
    </a>
  )
}

/** Each credited artist, linked separately, joined the way prose would. */
function Artists({ track, t }: { track: Track; t: Labels }) {
  if (track.artists.length === 0) {
    return null
  }

  return (
    <p {...stylex.props(styles.artist)}>
      {track.artists.map((artist, index) => (
        <span key={artist.url}>
          {index > 0 && ', '}
          <a
            href={artist.url}
            target="_blank"
            rel="noreferrer"
            title={t('openArtist', { name: artist.name })}
            {...stylex.props(styles.link)}
          >
            {artist.name}
          </a>
        </span>
      ))}
    </p>
  )
}

function TrackTitle({ track, t, style }: { track: Track; t: Labels; style?: stylex.StyleXStyles }) {
  return (
    <a
      href={track.url}
      target="_blank"
      rel="noreferrer"
      title={t('openTrack', { name: track.title })}
      {...stylex.props(styles.title, styles.link, style)}
    >
      {track.title}
    </a>
  )
}

/**
 * What is playing, live, and what was playing before it.
 *
 * The only client component that talks to an integration, and it talks to this
 * site rather than to Spotify: the route handler holds the credentials and
 * hands back the handful of fields drawn below. Nothing here could leak a
 * secret because nothing here has ever seen one.
 *
 * Renders nothing at all until there is something to say — no refresh token
 * configured, the request failed, or an account with no listening history all
 * end in the same place, and a missing block beats a broken one.
 */
export function MusicActivity() {
  const t = useTranslations('activity')
  const [activity, setActivity] = useState<Activity | null>(null)
  /** Interpolated between polls, so the bar moves with the music. */
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let timer: ReturnType<typeof setTimeout> | undefined

    async function poll() {
      try {
        const response = await fetch(ENDPOINT, { signal: controller.signal })
        if (response.ok) {
          const data = (await response.json()) as Activity
          setActivity(data)
          setElapsed(data.playing?.progressMs ?? 0)
        }
      } catch {
        // An abort on unmount, or the network. Keep whatever was last shown.
      }
      // Chained rather than on an interval: a slow response must not let two
      // requests overlap, and a hidden tab should cost nothing at all.
      if (!controller.signal.aborted && document.visibilityState === 'visible') {
        timer = setTimeout(poll, POLL_MS)
      }
    }

    function onVisibilityChange() {
      if (document.visibilityState === 'visible' && !controller.signal.aborted) {
        clearTimeout(timer)
        void poll()
      }
    }

    void poll()
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      controller.abort()
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [])

  const playing = activity?.playing ?? null
  const durationMs = playing?.durationMs
  const recent = activity?.recent ?? []

  useEffect(() => {
    if (!durationMs) {
      return undefined
    }
    const id = setInterval(() => {
      setElapsed((value) => Math.min(value + TICK_MS, durationMs))
    }, TICK_MS)
    return () => clearInterval(id)
  }, [durationMs])

  if (!activity || (!playing && recent.length === 0)) {
    return null
  }

  const percent = durationMs ? Math.min(100, (elapsed / durationMs) * 100) : 0

  return (
    <div {...stylex.props(styles.root)}>
      {playing && (
        <div>
          <p {...stylex.props(styles.caption)}>
            <span aria-hidden="true" {...stylex.props(styles.pulse)} />
            {t('listening')}
          </p>
          <div {...stylex.props(styles.current)}>
            <AlbumArt track={playing} t={t} style={styles.artPlaying} />
            <div {...stylex.props(styles.text)}>
              <TrackTitle track={playing} t={t} style={styles.titleLarge} />
              <Artists track={playing} t={t} />
            </div>
          </div>
          <div
            role="progressbar"
            aria-label={t('listening')}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(percent)}
            {...stylex.props(styles.bar)}
          >
            <span {...stylex.props(styles.fill(percent))} />
          </div>
        </div>
      )}

      {recent.length > 0 && (
        <div>
          <p {...stylex.props(styles.caption)}>{t('recentlyPlayed')}</p>
          <ul {...stylex.props(styles.list)}>
            {recent.map((track) => (
              <li key={track.url} {...stylex.props(styles.item)}>
                <AlbumArt track={track} t={t} style={styles.artRecent} />
                <div {...stylex.props(styles.text)}>
                  <TrackTitle track={track} t={t} />
                  <Artists track={track} t={t} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
