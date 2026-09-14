import { type PlayingTrack, type SpotifyActivity, type Track, getSpotifyActivity } from '~/lib/spotify'

/**
 * What is playing and what was, for the browser.
 *
 * The only Spotify surface this site exposes, and it is not a proxy: it takes
 * no parameters, reaches two fixed endpoints, and returns a fixed projection of
 * the result. The client id, the client secret and the refresh token stay on
 * the server; the browser never sees a Spotify token, a Spotify URL it did not
 * already have, or any field of Spotify's response that the interface does not
 * draw.
 *
 * The answer is the same for every visitor — it is one person's playback, not
 * theirs — so it is cached at the edge for a fraction of the polling interval.
 * A hundred people watching the page costs Spotify roughly three requests a
 * minute rather than two hundred.
 */

/** Shorter than the client's polling interval, so a poll is rarely a miss. */
const EDGE_CACHE_SECONDS = 20

export interface SpotifyActivityResponse {
  playing: PlayingTrack | null
  recent: Track[]
}

/**
 * Rebuilt field by field rather than spread.
 *
 * Spreading would mean that anything added to the domain type later — or
 * anything Spotify starts returning — reaches the browser without anyone
 * deciding it should. This way the payload can only ever contain what is
 * written here.
 */
function projectTrack(track: Track): Track {
  return {
    album: { name: track.album.name, ...(track.album.url && { url: track.album.url }) },
    artists: track.artists.map((artist) => ({ name: artist.name, url: artist.url })),
    title: track.title,
    url: track.url,
    ...(track.albumArt && {
      albumArt: { height: track.albumArt.height, url: track.albumArt.url, width: track.albumArt.width }
    })
  }
}

function project(activity: SpotifyActivity | null): SpotifyActivityResponse {
  if (!activity) {
    return { playing: null, recent: [] }
  }

  return {
    playing: activity.playing
      ? {
          ...projectTrack(activity.playing),
          durationMs: activity.playing.durationMs,
          progressMs: activity.playing.progressMs
        }
      : null,
    recent: activity.recent.map(projectTrack)
  }
}

export async function GET(): Promise<Response> {
  return Response.json(project(await getSpotifyActivity()), {
    headers: {
      'Cache-Control': `public, max-age=0, s-maxage=${EDGE_CACHE_SECONDS}, stale-while-revalidate=${EDGE_CACHE_SECONDS * 2}`
    }
  })
}
