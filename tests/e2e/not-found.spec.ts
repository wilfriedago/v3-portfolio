import { expect, test } from '@playwright/test'

/**
 * The 404, as a visitor meets it.
 *
 * Asserted in a browser rather than against the HTML on purpose: Next renders
 * this page's content from the RSC payload rather than into the served markup,
 * so a `curl` shows an empty body while a real visitor sees the page. That is a
 * property of the app having its root layout inside a route group, not of these
 * routes — every 404 in this app behaved that way before they existed.
 */
const MESSAGES = {
  de: { home: 'Zur Startseite', title: 'Diese Seite existiert nicht.' },
  en: { home: 'Return home', title: "This page doesn't exist." },
  fr: { home: "Retour à l'accueil", title: "Cette page n'existe pas." }
}

test.describe('404', () => {
  test('answers an unknown address with 404 and the designed page', async ({ page }) => {
    const response = await page.goto('/nonexistent')

    expect(response?.status()).toBe(404)
    await expect(page.getByRole('heading', { level: 1, name: MESSAGES.en.title })).toBeVisible()
  })

  for (const [locale, copy] of Object.entries(MESSAGES)) {
    const path = locale === 'en' ? '/nonexistent' : `/${locale}/nonexistent`

    test(`keeps the reader's language at ${path}`, async ({ page }) => {
      const response = await page.goto(path)

      expect(response?.status()).toBe(404)
      await expect(page.getByRole('heading', { level: 1, name: copy.title })).toBeVisible()
      await expect(page.getByRole('link', { name: copy.home })).toBeVisible()
    })
  }

  test('offers a way back into the site', async ({ page }) => {
    await page.goto('/works/no-such-case-study')

    await expect(page.getByRole('heading', { level: 1, name: MESSAGES.en.title })).toBeVisible()
    // The nav is present, so the 404 is not a dead end.
    await expect(page.getByRole('navigation', { name: 'Primary navigation' })).toBeVisible()

    await page.getByRole('link', { name: MESSAGES.en.home }).click()
    await expect(page).toHaveURL('http://localhost:3101/')
  })

  test('still 404s a slug that does not exist under a locale', async ({ page }) => {
    const response = await page.goto('/fr/works/no-such-case-study')

    expect(response?.status()).toBe(404)
    await expect(page.getByRole('heading', { level: 1, name: MESSAGES.fr.title })).toBeVisible()
  })

  test('keeps real routes working', async ({ page }) => {
    for (const [path, status] of [
      ['/', 200],
      ['/about', 200],
      ['/works', 200],
      ['/fr/about', 200]
    ] as const) {
      const response = await page.goto(path)
      expect(response?.status(), path).toBe(status)
    }
  })
})
