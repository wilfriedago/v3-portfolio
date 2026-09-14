import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

/**
 * The access token is cached in module scope, so each test imports a fresh copy
 * of the module rather than inheriting the token the last one minted.
 */
async function load() {
  vi.resetModules()
  return import('~/lib/spotify')
}

const TOKEN_RESPONSE = { access_token: 'access-token-123', expires_in: 3600 }

function jsonResponse(body: unknown, status = 200) {
  return Response.json(body, { status })
}

const TRACK = {
  name: 'Kerala',
  duration_ms: 222_000,
  artists: [
    { name: 'Bonobo', external_urls: { spotify: 'https://open.spotify.com/artist/bonobo' } },
    { name: 'Guest', external_urls: { spotify: 'https://open.spotify.com/artist/guest' } }
  ],
  album: {
    name: 'Migration',
    images: [{ url: 'https://i.scdn.co/image/abc', width: 640, height: 640 }],
    external_urls: { spotify: 'https://open.spotify.com/album/migration' }
  },
  external_urls: { spotify: 'https://open.spotify.com/track/abc' }
}

/** A second track, so dedupe and ordering have something to work on. */
const OTHER = {
  ...TRACK,
  name: 'Break Apart',
  artists: [{ name: 'Bonobo', external_urls: { spotify: 'https://open.spotify.com/artist/bonobo' } }],
  external_urls: { spotify: 'https://open.spotify.com/track/def' }
}

const playingResponse = (progress = 1000) =>
  jsonResponse({ is_playing: true, progress_ms: progress, currently_playing_type: 'track', item: TRACK })

const recentResponse = (...tracks: unknown[]) => jsonResponse({ items: tracks.map((track) => ({ track })) })

let fetchMock: ReturnType<typeof vi.fn<typeof fetch>>

beforeEach(() => {
  vi.stubEnv('SPOTIFY_CLIENT_ID', 'client-id')
  vi.stubEnv('SPOTIFY_CLIENT_SECRET', 'client-secret')
  vi.stubEnv('SPOTIFY_REFRESH_TOKEN', 'refresh-token')
  fetchMock = vi.fn<typeof fetch>()
  vi.stubGlobal('fetch', fetchMock)
  // The module warns on every failure path; the tests assert behaviour, not noise.
  vi.spyOn(console, 'warn').mockReturnValue(undefined)
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('getSpotifyActivity', () => {
  it('does nothing at all without a refresh token', async () => {
    vi.stubEnv('SPOTIFY_REFRESH_TOKEN', '')
    const { getSpotifyActivity } = await load()

    expect(await getSpotifyActivity()).toBeNull()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('trades the refresh token for an access token, then reads the player', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(TOKEN_RESPONSE))
      .mockResolvedValueOnce(playingResponse())
      .mockResolvedValueOnce(recentResponse(OTHER))
    const { getSpotifyActivity } = await load()

    expect((await getSpotifyActivity())?.playing).toStrictEqual({
      album: { name: 'Migration', url: 'https://open.spotify.com/album/migration' },
      albumArt: { height: 640, url: 'https://i.scdn.co/image/abc', width: 640 },
      artists: [
        { name: 'Bonobo', url: 'https://open.spotify.com/artist/bonobo' },
        { name: 'Guest', url: 'https://open.spotify.com/artist/guest' }
      ],
      durationMs: 222_000,
      progressMs: 1000,
      title: 'Kerala',
      url: 'https://open.spotify.com/track/abc'
    })
  })

  it('keeps every artist linkable rather than joining them into a string', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(TOKEN_RESPONSE))
      .mockResolvedValueOnce(playingResponse())
      .mockResolvedValueOnce(recentResponse())
    const { getSpotifyActivity } = await load()

    const artists = (await getSpotifyActivity())?.playing?.artists ?? []
    expect(artists).toHaveLength(2)
    expect(artists.every((artist) => artist.url.startsWith('https://open.spotify.com/artist/'))).toBe(true)
  })

  it('drops an artist Spotify gives no link for rather than rendering dead text', async () => {
    const anonymous = { ...TRACK, artists: [{ name: 'Bonobo' }, ...TRACK.artists.slice(1)] }
    fetchMock
      .mockResolvedValueOnce(jsonResponse(TOKEN_RESPONSE))
      .mockResolvedValueOnce(jsonResponse({ is_playing: true, currently_playing_type: 'track', item: anonymous }))
      .mockResolvedValueOnce(recentResponse())
    const { getSpotifyActivity } = await load()

    expect((await getSpotifyActivity())?.playing?.artists).toStrictEqual([
      { name: 'Guest', url: 'https://open.spotify.com/artist/guest' }
    ])
  })

  it('sends the refresh token to Spotify and nowhere else', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(TOKEN_RESPONSE))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(recentResponse(TRACK))
    const { getSpotifyActivity } = await load()
    await getSpotifyActivity()

    const [tokenUrl] = fetchMock.mock.calls[0] as [string]
    expect(tokenUrl).toBe('https://accounts.spotify.com/api/token')
    for (const [url] of fetchMock.mock.calls as [string][]) {
      expect(url.startsWith('https://accounts.spotify.com/') || url.startsWith('https://api.spotify.com/')).toBe(true)
    }
  })

  it('reports recent plays with no current track when nothing is playing', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(TOKEN_RESPONSE))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(recentResponse(TRACK, OTHER))
    const { getSpotifyActivity } = await load()

    const activity = await getSpotifyActivity()
    expect(activity?.playing).toBeNull()
    expect(activity?.recent.map((track) => track.title)).toStrictEqual(['Kerala', 'Break Apart'])
  })

  it('never lists the track playing now among the recent ones', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(TOKEN_RESPONSE))
      .mockResolvedValueOnce(playingResponse())
      .mockResolvedValueOnce(recentResponse(TRACK, OTHER))
    const { getSpotifyActivity } = await load()

    const activity = await getSpotifyActivity()
    expect(activity?.playing?.title).toBe('Kerala')
    expect(activity?.recent.map((track) => track.title)).toStrictEqual(['Break Apart'])
  })

  it('collapses a track played several times into one card', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(TOKEN_RESPONSE))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(recentResponse(TRACK, TRACK, TRACK, OTHER, TRACK))
    const { getSpotifyActivity } = await load()

    expect((await getSpotifyActivity())?.recent.map((track) => track.title)).toStrictEqual(['Kerala', 'Break Apart'])
  })

  it('shows at most five recent tracks', async () => {
    const many = Array.from({ length: 12 }, (_, index) => ({
      ...TRACK,
      name: `Track ${index}`,
      external_urls: { spotify: `https://open.spotify.com/track/${index}` }
    }))
    fetchMock
      .mockResolvedValueOnce(jsonResponse(TOKEN_RESPONSE))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(recentResponse(...many))
    const { getSpotifyActivity } = await load()

    expect((await getSpotifyActivity())?.recent).toHaveLength(5)
  })

  it('treats a podcast or an ad as nothing playing', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(TOKEN_RESPONSE))
      .mockResolvedValueOnce(
        jsonResponse({ is_playing: true, currently_playing_type: 'episode', item: { name: 'Ep. 1' } })
      )
      .mockResolvedValueOnce(recentResponse(TRACK))
    const { getSpotifyActivity } = await load()

    const activity = await getSpotifyActivity()
    expect(activity?.playing).toBeNull()
    expect(activity?.recent).toHaveLength(1)
  })

  it('returns null when there is nothing playing and nothing played', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(TOKEN_RESPONSE))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(recentResponse())
    const { getSpotifyActivity } = await load()

    expect(await getSpotifyActivity()).toBeNull()
  })

  it('reuses the access token across polls rather than minting one each time', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(TOKEN_RESPONSE))
      .mockResolvedValueOnce(playingResponse())
      .mockResolvedValueOnce(recentResponse(OTHER))
      .mockResolvedValueOnce(playingResponse())
      .mockResolvedValueOnce(recentResponse(OTHER))
    const { getSpotifyActivity } = await load()

    await getSpotifyActivity()
    await getSpotifyActivity()

    const tokenCalls = (fetchMock.mock.calls as [string][]).filter(([url]) => url.includes('accounts.spotify.com'))
    expect(tokenCalls).toHaveLength(1)
  })

  it('returns null when the refresh token has been revoked', async () => {
    fetchMock.mockResolvedValueOnce(new Response('', { status: 400 }))
    const { getSpotifyActivity } = await load()

    expect(await getSpotifyActivity()).toBeNull()
  })

  it('returns null when the request throws', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(TOKEN_RESPONSE)).mockRejectedValueOnce(new Error('offline'))
    const { getSpotifyActivity } = await load()

    expect(await getSpotifyActivity()).toBeNull()
  })
})
