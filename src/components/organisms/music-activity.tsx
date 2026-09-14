'use client'

import { useEffect, useState } from 'react'

import * as stylex from '@stylexjs/stylex'
import { useTranslations } from 'next-intl'

import { type Track } from '~/lib/spotify'

import styles from './music-activity.styles'

const ENDPOINT = '/spotify/now-playing'

/** Often enough to feel live, rarely enough that the tab costs nothing. */
const POLL_MS = 30_000

interface Activity {
  playing: Track | null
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
            {...stylex.props(styles.link, styles.inlineTarget)}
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

/** How many recent rows the placeholder stands in for, matching a typical response. */
const SKELETON_ROWS = 3

/**
 * The placeholder shown until the first response arrives.
 *
 * Structurally identical to the real thing — same captions, same art sizes,
 * same rows — so the data landing swaps text into boxes that are already the
 * right height rather than pushing the page around. The component used to
 * render `null` while it waited, which meant this whole block appeared out of
 * nowhere a moment after `/now` had settled.
 *
 * `aria-hidden`, because it says nothing. The captions are real words and would
 * otherwise be announced twice: once as a promise and again as a fact. The
 * region's `aria-busy` is what tells assistive technology to wait.
 */
/**
 * A placeholder standing in for one line of text.
 *
 * It wears the very styles the text it replaces wears, and holds a non-breaking
 * space, so the line box it makes is the real line box — not an approximation
 * of it in pixels that the next type change would invalidate. The visible bar
 * is absolutely positioned inside and so contributes no height.
 */
function SkeletonBar({ width }: { width: stylex.StyleXStyles }) {
  return <span {...stylex.props(styles.skeletonBar, width, styles.placeholder)} />
}

/** Mirrors `TrackTitle`: the same element, the same styles, no words. */
function SkeletonTitle({ large, width }: { large?: boolean; width: stylex.StyleXStyles }) {
  return (
    <span {...stylex.props(styles.title, styles.link, large && styles.titleLarge, styles.skeletonSlot)}>
      {'\u00A0'}
      <SkeletonBar width={width} />
    </span>
  )
}

/** Mirrors `Artists`: a `<p>` around an inline target, which is what sets its line box. */
function SkeletonArtist() {
  return (
    <p {...stylex.props(styles.artist)}>
      <span {...stylex.props(styles.link, styles.inlineTarget, styles.skeletonSlot)}>
        {'\u00A0'}
        <SkeletonBar width={styles.skeletonBarNarrow} />
      </span>
    </p>
  )
}

function MusicSkeleton({ t }: { t: Labels }) {
  return (
    <div aria-hidden="true" aria-busy="true" {...stylex.props(styles.root)}>
      <div>
        <p {...stylex.props(styles.caption)}>
          <span {...stylex.props(styles.pulse)} />
          {t('listening')}
        </p>
        <div {...stylex.props(styles.current)}>
          <span {...stylex.props(styles.artPlaying, styles.placeholder)} />
          <div {...stylex.props(styles.text)}>
            <SkeletonTitle large width={styles.skeletonBarWide} />
            <SkeletonArtist />
          </div>
        </div>
      </div>

      <div>
        <p {...stylex.props(styles.caption)}>{t('recentlyPlayed')}</p>
        <ul {...stylex.props(styles.list)}>
          {Array.from({ length: SKELETON_ROWS }, (_, row) => (
            <li key={row} {...stylex.props(styles.item)}>
              <span {...stylex.props(styles.artRecent, styles.placeholder)} />
              <div {...stylex.props(styles.text)}>
                <SkeletonTitle width={styles.skeletonBarMedium} />
                <SkeletonArtist />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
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
  /*
   * Whether a first attempt has finished, successfully or not. Without it the
   * skeleton and "nothing to show" are the same state, so a request that fails
   * — no credentials, Spotify down — would shimmer forever instead of quietly
   * getting out of the way.
   */
  const [settled, setSettled] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    let timer: ReturnType<typeof setTimeout> | undefined

    async function poll() {
      try {
        const response = await fetch(ENDPOINT, { signal: controller.signal })
        if (response.ok) {
          setActivity((await response.json()) as Activity)
        }
      } catch {
        // An abort on unmount, or the network. Keep whatever was last shown.
      } finally {
        if (!controller.signal.aborted) {
          setSettled(true)
        }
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
  const recent = activity?.recent ?? []

  if (!settled && !activity) {
    return <MusicSkeleton t={t} />
  }

  if (!playing && recent.length === 0) {
    return null
  }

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
