import { expect, test } from '@playwright/test'

/**
 * The music placeholder must measure exactly what it is standing in for.
 *
 * This is the one property that cannot be checked anywhere but a browser, and
 * the only reason the skeleton exists: if the box changes size when the data
 * lands, the page moves under whoever is reading it, and the block sits low
 * enough on `/now` that everything above it has already settled. A pixel here
 * is a layout shift there.
 *
 * The response is stubbed and held so both states can be measured in one run.
 */
const PAYLOAD = {
  playing: {
    album: { name: 'An album', url: 'https://open.spotify.com/album/1' },
    albumArt: null,
    artists: [{ name: 'An Artist', url: 'https://open.spotify.com/artist/1' }],
    title: 'A reasonably long track title',
    url: 'https://open.spotify.com/track/1'
  },
  recent: [1, 2, 3].map((n) => ({
    album: { name: `Album ${n}`, url: `https://open.spotify.com/album/${n}` },
    albumArt: null,
    artists: [{ name: `Artist ${n}`, url: `https://open.spotify.com/artist/${n}` }],
    title: `Recent track ${n}`,
    url: `https://open.spotify.com/track/r${n}`
  }))
}

/** The music block's own box, found from the caption it always renders. */
const MEASURE = `(() => {
  const caption = [...document.querySelectorAll('p')].find((p) => /Listening/i.test(p.textContent || ''))
  const root = caption ? caption.closest('div').parentElement : null
  if (!root) return null
  return {
    height: root.getBoundingClientRect().height,
    rows: [...root.querySelectorAll('li')].map((li) => li.getBoundingClientRect().height)
  }
})()`

test('the placeholder occupies exactly the box the tracks will', async ({ page }) => {
  let release: (() => void) | undefined
  const held = new Promise<void>((resolve) => {
    release = resolve
  })

  await page.route('**/spotify/now-playing', async (route) => {
    await held
    await route.fulfill({ body: JSON.stringify(PAYLOAD), contentType: 'application/json' })
  })

  await page.goto('/now')

  const skeleton = await expect
    .poll(async () => await page.evaluate(MEASURE), { message: 'skeleton never rendered' })
    .not.toBeNull()
    .then(async () => (await page.evaluate(MEASURE)) as { height: number; rows: number[] })

  expect(skeleton.rows.length).toBeGreaterThan(0)

  release?.()
  await page.getByRole('link', { name: 'Recent track 1' }).waitFor()

  const loaded = (await page.evaluate(MEASURE)) as { height: number; rows: number[] }

  expect(loaded.height).toBe(skeleton.height)
  expect(loaded.rows).toEqual(skeleton.rows)
})
