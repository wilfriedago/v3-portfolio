import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { type PlayingTrack, type SpotifyActivity, type Track } from '~/lib/spotify'

const getSpotifyActivity = vi.fn<() => Promise<SpotifyActivity | null>>()

vi.mock(import('~/lib/spotify'), () => ({ getSpotifyActivity: () => getSpotifyActivity() }))

const { GET } = await import('./route')

/** Aliased: a lone `GET()` reads as a constructor call to the linter. */
const get = GET

/** Exactly the fields the interface draws. Anything else is a leak. */
const TRACK_FIELDS = ['album', 'albumArt', 'artists', 'title', 'url']
const PLAYING_FIELDS = [...TRACK_FIELDS, 'durationMs', 'progressMs'].toSorted()

const TRACK: Track = {
  album: { name: 'Migration', url: 'https://open.spotify.com/album/migration' },
  albumArt: { height: 640, url: 'https://i.scdn.co/image/abc', width: 640 },
  artists: [{ name: 'Bonobo', url: 'https://open.spotify.com/artist/bonobo' }],
  title: 'Kerala',
  url: 'https://open.spotify.com/track/abc'
}

const PLAYING: PlayingTrack = { ...TRACK, durationMs: 222_000, progressMs: 1000 }

beforeEach(() => {
  vi.stubEnv('SPOTIFY_CLIENT_ID', 'super-secret-id')
  vi.stubEnv('SPOTIFY_CLIENT_SECRET', 'super-secret-secret')
  vi.stubEnv('SPOTIFY_REFRESH_TOKEN', 'super-secret-refresh-token')
  getSpotifyActivity.mockReset()
})

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('GET /spotify/now-playing', () => {
  it('returns the current track and the recent ones under stable keys', async () => {
    getSpotifyActivity.mockResolvedValue({ playing: PLAYING, recent: [TRACK] })

    const body = (await (await get()).json()) as SpotifyActivity
    expect(body.playing?.title).toBe('Kerala')
    expect(body.recent).toHaveLength(1)
  })

  it('returns empty rather than an error when there is nothing to show', async () => {
    getSpotifyActivity.mockResolvedValue(null)

    const response = await get()
    expect(response.status).toBe(200)
    expect(await response.json()).toStrictEqual({ playing: null, recent: [] })
  })

  it('exposes only the fields the interface draws', async () => {
    getSpotifyActivity.mockResolvedValue({ playing: PLAYING, recent: [TRACK] })

    const body = (await (await get()).json()) as { playing: Record<string, unknown>; recent: Record<string, unknown>[] }
    expect(Object.keys(body).toSorted()).toStrictEqual(['playing', 'recent'])
    expect(Object.keys(body.playing).toSorted()).toStrictEqual(PLAYING_FIELDS)
    expect(Object.keys(body.recent[0] ?? {}).toSorted()).toStrictEqual(TRACK_FIELDS)
  })

  it('carries the artist and album links the interface needs', async () => {
    getSpotifyActivity.mockResolvedValue({ playing: PLAYING, recent: [] })

    const body = (await (await get()).json()) as SpotifyActivity
    expect(body.playing?.artists[0]?.url).toBe('https://open.spotify.com/artist/bonobo')
    expect(body.playing?.album.url).toBe('https://open.spotify.com/album/migration')
  })

  it('drops anything the upstream adds that the interface does not draw', async () => {
    // Fields the domain type does not have: the projection must not carry them.
    const leaky = { ...TRACK, accessToken: 'leaked', context: { uri: 'spotify:user:me' } } as Track
    getSpotifyActivity.mockResolvedValue({ playing: null, recent: [leaky] })

    const body = (await (await get()).json()) as { recent: Record<string, unknown>[] }
    expect(Object.keys(body.recent[0] ?? {}).toSorted()).toStrictEqual(TRACK_FIELDS)
    expect(body.recent[0]?.accessToken).toBeUndefined()
  })

  it('never puts a credential in the response body', async () => {
    getSpotifyActivity.mockResolvedValue({ playing: PLAYING, recent: [TRACK] })

    const serialised = await (await get()).text()
    for (const secret of ['super-secret-id', 'super-secret-secret', 'super-secret-refresh-token']) {
      expect(serialised).not.toContain(secret)
    }
    expect(serialised).not.toMatch(/token/i)
  })

  it('caches at the edge, because the answer is the same for every visitor', async () => {
    getSpotifyActivity.mockResolvedValue({ playing: null, recent: [TRACK] })

    const cacheControl = (await get()).headers.get('Cache-Control') ?? ''
    expect(cacheControl).toContain('s-maxage=20')
    expect(cacheControl).toContain('stale-while-revalidate')
  })
})
