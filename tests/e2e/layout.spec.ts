import { expect, test } from '@playwright/test'

/**
 * The page's measures.
 *
 * These exist because the failure they guard against is invisible everywhere
 * else: `--layout-max-width` read a primitive that a token refactor had
 * removed, so `max-width` resolved to nothing and every page ran the full width
 * of the viewport. TypeScript, the linter and the build were all perfectly
 * happy — a browser is the only thing that can see it.
 */

/** Matches `--size-content-max` and `--size-content-prose` in the primitives. */
const PAGE_WIDTH = 1120
const PROSE_WIDTH = 680

test.describe('layout measures', () => {
  test('the page is centred and stops at its maximum width', async ({ page }) => {
    await page.setViewportSize({ height: 900, width: 1512 })
    await page.goto('/')

    const box = await page.locator('main#main-content section > div').first().boundingBox()
    expect(box?.width).toBe(PAGE_WIDTH)
    // Centred: the margins either side have to match.
    expect(box?.x).toBeCloseTo((1512 - PAGE_WIDTH) / 2, 0)
  })

  test('an essay is read in a column, not across the window', async ({ page }) => {
    await page.setViewportSize({ height: 900, width: 1512 })
    await page.goto('/notes/hello-world')

    const prose = await page.locator('.prose').boundingBox()
    expect(prose?.width).toBeLessThanOrEqual(PROSE_WIDTH)
  })

  test('the gutter survives a narrow window without overflowing it', async ({ page }) => {
    await page.setViewportSize({ height: 800, width: 390 })
    await page.goto('/notes/hello-world')

    const prose = await page.locator('.prose').boundingBox()
    expect(prose?.x).toBeGreaterThan(0)
    expect((prose?.x ?? 0) + (prose?.width ?? 0)).toBeLessThanOrEqual(390)

    // Nothing may push the document sideways at this width.
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(scrollWidth).toBeLessThanOrEqual(390)
  })
})
