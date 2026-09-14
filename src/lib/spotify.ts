/**
 * What is playing, from Spotify.
 *
 * Spotify's player endpoints read a person's account, not an application's, so
 * client credentials alone cannot reach them. The authorisation happens once,
 * by hand, and leaves behind a refresh token; from then on this module trades
 * that token for a short-lived access token whenever it needs one. See
 * `src/app/(routes)/spotify/authorize` for the one-time dance.
 *
 * Server-side only: the client secret and the refresh token are secrets, and
 * neither ever reaches the browser — the client component talks to this site's
 * own route handler instead. Every failure returns `null` and the caller
 * renders nothing, the same contract `wakatime.ts` sets out and for the same
 * reason.
 */

/** Enough to fill the carousel without turning it into a history page. */
const RECENT_LIMIT = 5

/**
 * More than are shown, because a repeated track collapses to one entry and a
 * morning spent on the same album would otherwise leave the row nearly empty.
 */
const RECENT_FETCH = 20

const TOKEN_ENDPOINT = 'https://accounts.spotify.com/api/token'
const NOW_PLAYING_ENDPOINT = 'https://api.spotify.com/v1/me/player/currently-playing'
const RECENTLY_PLAYED_ENDPOINT = `https://api.spotify.com/v1/me/player/recently-played?limit=${RECENT_FETCH}`

/** Everything the one-time authorisation has to ask for. */
export const SPOTIFY_SCOPES = ['user-read-currently-playing', 'user-read-recently-played'] as const

/**
 * Whether the integration has what it needs.
 *
 * Server-side, so the page can decide not to render the block at all rather
 * than leaving a labelled gap where a track would go. The client component
 * still removes itself when Spotify has nothing to report — this only covers
 * the case where it was never going to report anything.
 */
export function isSpotifyConfigured(): boolean {
  return Boolean(
    process.env.SPOTIFY_CLIENT_ID && process.env.SPOTIFY_CLIENT_SECRET && process.env.SPOTIFY_REFRESH_TOKEN
  )
}

export interface Artist {
  name: string
  url: string
}

export interface Album {
  name: string
  /** Absent only if Spotify omits it, which it does not in practice. */
  url?: string
}

/**
 * The site's own model of a track, which is not Spotify's.
 *
 * One shape for both halves of the block: the thing playing and the things
 * played before it differ in whether there is a position to report, not in what
 * a track is.
 */
export interface Track {
  title: string
  url: string
  /** Every credited artist, each linkable in its own right. */
  artists: Artist[]
  album: Album
  albumArt?: { url: string; width: number; height: number }
}

/** A track with a position, which only the one currently playing has. */
export interface PlayingTrack extends Track {
  progressMs: number
  durationMs: number
}

export interface SpotifyActivity {
  /** Null whenever nothing is playing, which is most of the time. */
  playing: PlayingTrack | null
  /** The last few finished plays, newest first. */
  recent: Track[]
}

interface SpotifyImage {
  url?: string
  width?: number
  height?: number
}

interface SpotifyExternalUrls {
  spotify?: string
}

interface SpotifyTrack {
  name?: string
  duration_ms?: number
  artists?: { name?: string; external_urls?: SpotifyExternalUrls }[]
  album?: { name?: string; images?: SpotifyImage[]; external_urls?: SpotifyExternalUrls }
  external_urls?: SpotifyExternalUrls
}

interface CurrentlyPlaying {
  is_playing?: boolean
  progress_ms?: number
  currently_playing_type?: string
  item?: SpotifyTrack | null
}

interface RecentlyPlayed {
  items?: { track?: SpotifyTrack }[]
}

function warn(message: string, error?: unknown): null {
  // oxlint-disable-next-line no-console -- a silent integration is a dead one
  console.warn(`Spotify: ${message}`, error ?? '')
  return null
}

/**
 * Access tokens last an hour, so minting one per poll would spend a request on
 * the token endpoint for every request on the player endpoint. Held in module
 * scope, which is per-instance and therefore best-effort — the cost of a miss is
 * one extra round trip, not a wrong answer. The in-flight promise is shared so
 * that a burst of concurrent polls makes one request between them rather than
 * one each.
 */
let cachedToken: { value: string; expiresAt: number } | null = null
let inFlight: Promise<string | null> | null = null

/** A minute of headroom, so a token never expires mid-request. */
const EXPIRY_MARGIN_MS = 60_000

async function requestAccessToken(): Promise<string | null> {
  const id = process.env.SPOTIFY_CLIENT_ID
  const secret = process.env.SPOTIFY_CLIENT_SECRET
  const refreshToken = process.env.SPOTIFY_REFRESH_TOKEN

  if (!id || !secret || !refreshToken) {
    return null
  }

  try {
    const response = await fetch(TOKEN_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: refreshToken }),
      cache: 'no-store'
    })

    if (!response.ok) {
      /*
       * A 400 here almost always means the refresh token was revoked — by
       * changing the Spotify password, or by removing the app's access — and no
       * amount of retrying will fix it. Say which, because the symptom
       * downstream is only ever a missing block.
       */
      return warn(`token exchange failed: ${response.status} ${response.statusText}`)
    }

    const data = (await response.json()) as { access_token?: string; expires_in?: number }
    if (!data.access_token) {
      return warn('token exchange returned no access token')
    }

    const lifetimeMs = (data.expires_in ?? 3600) * 1000
    cachedToken = { expiresAt: Date.now() + lifetimeMs - EXPIRY_MARGIN_MS, value: data.access_token }
    return data.access_token
  } catch (error) {
    return warn('token request failed', error)
  }
}

async function accessToken(): Promise<string | null> {
  if (cachedToken && cachedToken.expiresAt > Date.now()) {
    return cachedToken.value
  }
  inFlight ??= requestAccessToken().finally(() => {
    inFlight = null
  })
  return inFlight
}

/**
 * One Spotify track, reduced to what the block draws.
 *
 * The artists stay a list rather than a joined string: each one is its own page
 * on Spotify, and flattening them here would make that link impossible to build
 * later. An artist Spotify gives no URL for is dropped rather than rendered as
 * dead text.
 */
function toTrack(track: SpotifyTrack): Track | null {
  const title = track.name
  const url = track.external_urls?.spotify
  if (!title || !url) {
    return null
  }

  const artists = (track.artists ?? [])
    .map((artist) =>
      artist.name && artist.external_urls?.spotify ? { name: artist.name, url: artist.external_urls.spotify } : null
    )
    .filter((artist) => artist !== null)

  const cover = track.album?.images?.find((image) => image.url && image.width && image.height)

  return {
    album: {
      name: track.album?.name ?? '',
      ...(track.album?.external_urls?.spotify && { url: track.album.external_urls.spotify })
    },
    artists,
    title,
    url,
    ...(cover?.url &&
      cover.width &&
      cover.height && { albumArt: { height: cover.height, url: cover.url, width: cover.width } })
  }
}

/**
 * What is playing, if anything is.
 *
 * 204 is Spotify's way of saying nothing is; 202 turns up when the player is
 * between devices. `item` is null between tracks, and the type is `ad` or
 * `episode` when the thing playing is not a song — a podcast has no artists and
 * would render as a title with an empty byline. All of them mean the same thing
 * here: there is no track to put at the top of the block.
 */
async function fetchPlaying(token: string): Promise<PlayingTrack | null> {
  const response = await fetch(NOW_PLAYING_ENDPOINT, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store'
  })

  if (response.status === 204 || response.status === 202) {
    return null
  }

  if (response.status === 401) {
    // The cached token was rejected; drop it so the next poll mints a fresh one.
    cachedToken = null
    return warn('access token rejected')
  }

  if (!response.ok) {
    return warn(`currently playing: ${response.status} ${response.statusText}`)
  }

  const data = (await response.json()) as CurrentlyPlaying

  if (!data.item || data.currently_playing_type !== 'track' || data.is_playing !== true) {
    return null
  }

  const track = toTrack(data.item)
  if (!track) {
    return null
  }

  return { ...track, durationMs: data.item.duration_ms ?? 0, progressMs: data.progress_ms ?? 0 }
}

/**
 * Recent finished plays, newest first and deduplicated by URL.
 *
 * Spotify counts every play, so an album on repeat returns the same track
 * several times and the row would show one song five times over. The first
 * occurrence wins, which is the most recent one. Trimming to the displayed
 * count happens later, once the track playing now is known and can be excluded.
 */
async function fetchRecent(token: string): Promise<Track[]> {
  const response = await fetch(RECENTLY_PLAYED_ENDPOINT, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store'
  })

  if (!response.ok) {
    warn(`recently played: ${response.status} ${response.statusText}`)
    return []
  }

  const { items } = (await response.json()) as RecentlyPlayed
  const seen = new Set<string>()
  const tracks: Track[] = []

  for (const item of items ?? []) {
    const track = item.track ? toTrack(item.track) : null
    if (track && !seen.has(track.url)) {
      seen.add(track.url)
      tracks.push(track)
    }
  }

  return tracks
}

/**
 * Everything the block draws, in one call.
 *
 * The two endpoints are independent, so they go out together rather than one
 * after the other — the poll costs one round trip's latency, not two. Returns
 * `null` when there is nothing to show at all, which is what tells the client
 * component to render nothing rather than an empty frame.
 */
export async function getSpotifyActivity(): Promise<SpotifyActivity | null> {
  const token = await accessToken()
  if (!token) {
    return null
  }

  try {
    /*
     * Independent endpoints, so they go out together: the poll costs one round
     * trip's latency rather than two. Neither rejects — both report their own
     * failures and resolve empty — so there is nothing here to partially fail.
     */
    const [playing, played] = await Promise.all([fetchPlaying(token), fetchRecent(token)])
    // The track playing now belongs at the top of the block, not also in the row
    // underneath it.
    const recent = played.filter((track) => track.url !== playing?.url).slice(0, RECENT_LIMIT)

    return playing || recent.length > 0 ? { playing, recent } : null
  } catch (error) {
    return warn('request failed', error)
  }
}
