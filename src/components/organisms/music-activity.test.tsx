import { render, screen, waitFor, within } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'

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

const PLAYING = track(0)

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

  it('shows the track playing now under its own heading', async () => {
    renderWith({ playing: PLAYING, recent: [] })

    expect(await screen.findByText('Track 0')).toBeInTheDocument()
    expect(screen.getByText(t.listening)).toBeInTheDocument()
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
  })
})

/**
 * The three states this component has, which used to be two.
 *
 * "Waiting for the first response" and "there is nothing to show" rendered the
 * same `null`, so the block appeared out of nowhere once Spotify answered and
 * pushed everything below it down the page. They are distinct now, and the
 * distinction is what these check — including the case that would bring the
 * shimmer back forever if it were got wrong.
 */
describe('MusicActivity while loading', () => {
  /** A fetch that never settles, which is the state the skeleton exists for. */
  function renderPending() {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockReturnValue(new Promise(() => {}) as never))
    return render(
      <NextIntlClientProvider locale="en" messages={en}>
        <MusicActivity />
      </NextIntlClientProvider>
    )
  }

  it('shows a placeholder rather than an empty gap', () => {
    const { container } = renderPending()

    expect(container).not.toBeEmptyDOMElement()
    expect(container.querySelector('[aria-busy="true"]')).toBeInTheDocument()
  })

  it('hides the placeholder from assistive technology, having nothing to say', () => {
    const { container } = renderPending()

    // The captions inside are real words; announcing them before they are true
    // would promise a track that may never arrive.
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true')
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('stands in for the rows it is about to show', () => {
    const { container } = renderPending()

    // One now-playing block plus the recent rows, so the box is the right size
    // before the data decides what goes in it.
    expect(container.querySelectorAll('li')).toHaveLength(3)
  })

  it('gives way to the content once it arrives', async () => {
    const { container } = renderWith({ playing: PLAYING, recent: [] })

    expect(await screen.findByText('Track 0')).toBeInTheDocument()
    expect(container.querySelector('[aria-busy="true"]')).not.toBeInTheDocument()
  })

  it('gets out of the way when the request fails, rather than shimmering forever', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockRejectedValue(new Error('offline')))
    const { container } = render(
      <NextIntlClientProvider locale="en" messages={en}>
        <MusicActivity />
      </NextIntlClientProvider>
    )

    await waitFor(() => expect(container).toBeEmptyDOMElement())
  })

  it('gets out of the way when the response carries nothing', async () => {
    const { container } = renderWith({ playing: null, recent: [] })

    await waitFor(() => expect(container).toBeEmptyDOMElement())
  })
})
