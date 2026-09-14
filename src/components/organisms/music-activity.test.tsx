import { render, screen, waitFor, within } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { MusicActivity } from '~/components/organisms/music-activity'

import en from '../../../messages/en.json'

const t = en.activity
const ENDPOINT = '/spotify/now-playing'

const track = (n: number) => ({
  album: { name: `Album ${n}`, url: `https://open.spotify.com/album/${n}` },
  albumArt: { height: 640, url: `https://i.scdn.co/image/${n}`, width: 640 },
  artists: [{ name: `Artist ${n}`, url: `https://open.spotify.com/artist/${n}` }],
  title: `Track ${n}`,
  url: `https://open.spotify.com/track/${n}`
})

const PLAYING = { ...track(0), durationMs: 200_000, progressMs: 50_000 }

function renderWith(payload: unknown) {
  vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValue(Response.json(payload) as never))
  return render(
    <NextIntlClientProvider locale="en" messages={en}>
      <MusicActivity />
    </NextIntlClientProvider>
  )
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('MusicActivity', () => {
  it('renders nothing at all when there is nothing to show', async () => {
    const { container } = renderWith({ playing: null, recent: [] })
    await waitFor(() => expect(globalThis.fetch).toHaveBeenCalledWith(ENDPOINT, expect.anything()))
    expect(container).toBeEmptyDOMElement()
  })

  it('shows the track playing now with its position', async () => {
    renderWith({ playing: PLAYING, recent: [] })

    expect(await screen.findByText('Track 0')).toBeInTheDocument()
    expect(screen.getByText(t.listening)).toBeInTheDocument()
    // 50s of 200s.
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '25')
  })

  it('gives the track, the artist and the album each their own link', async () => {
    renderWith({ playing: PLAYING, recent: [] })

    const title = await screen.findByRole('link', { name: 'Track 0' })
    expect(title).toHaveAttribute('href', 'https://open.spotify.com/track/0')
    expect(title).toHaveAttribute('title', 'Open “Track 0” on Spotify')

    const artist = screen.getByRole('link', { name: 'Artist 0' })
    expect(artist).toHaveAttribute('href', 'https://open.spotify.com/artist/0')
    expect(artist).toHaveAttribute('title', 'Open Artist 0 on Spotify')

    const album = screen.getByRole('link', { name: 'Open the album “Album 0” on Spotify' })
    expect(album).toHaveAttribute('href', 'https://open.spotify.com/album/0')
    expect(album).toHaveAttribute('title', 'Open the album “Album 0” on Spotify')
  })

  it('never nests one link inside another', async () => {
    renderWith({ playing: PLAYING, recent: [track(1)] })
    await screen.findByText('Track 0')

    for (const link of screen.getAllByRole('link')) {
      expect(link.querySelector('a')).toBeNull()
    }
  })

  it('opens every link in a new tab, safely', async () => {
    renderWith({ playing: PLAYING, recent: [track(1)] })
    await screen.findByText('Track 0')

    for (const link of screen.getAllByRole('link')) {
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', expect.stringContaining('noreferrer'))
    }
  })

  it('lists the five most recent tracks, plainly', async () => {
    renderWith({ playing: null, recent: [1, 2, 3, 4, 5].map(track) })

    const list = await screen.findByRole('list')
    expect(within(list).getAllByRole('listitem')).toHaveLength(5)
    expect(screen.getByText(t.recentlyPlayed)).toBeInTheDocument()
  })

  it('offers no scroll controls: the list is not a carousel', async () => {
    renderWith({ playing: null, recent: [1, 2, 3, 4, 5].map(track) })
    await screen.findByRole('list')

    expect(screen.queryAllByRole('button')).toHaveLength(0)
  })

  it('keeps the recent tracks in the order they were played', async () => {
    renderWith({ playing: null, recent: [3, 1, 2].map(track) })

    const list = await screen.findByRole('list')
    const titles = within(list)
      .getAllByRole('listitem')
      .map((item) => item.textContent)
    expect(titles.map((text) => text?.startsWith('Track 3') ?? false)).toStrictEqual([true, false, false])
  })

  it('keeps the cover decorative once it is a labelled link', async () => {
    renderWith({ playing: null, recent: [track(1)] })
    await screen.findByText('Track 1')

    // The link carries the destination; the image would only repeat it.
    expect(document.querySelector('img')).toHaveAttribute('alt', '')
  })

  it('shows recent tracks on their own when nothing is playing', async () => {
    renderWith({ playing: null, recent: [track(1)] })

    expect(await screen.findByText('Track 1')).toBeInTheDocument()
    expect(screen.queryByText(t.listening)).not.toBeInTheDocument()
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
  })
})
