import { notFound } from 'next/navigation'

import { STATE_COOKIE, callbackUrl, isSetupAllowed } from '../shared'

/**
 * Step two of the one-time authorisation: trade the code for a refresh token.
 *
 * The token is printed to the page rather than written anywhere: this runs on
 * localhost, once, and a secret that a script wrote into a file is a secret
 * nobody read. Nothing here is logged, for the same reason — a console line
 * outlives the browser tab.
 */

const TEXT = { 'Content-Type': 'text/plain; charset=utf-8' }

const text = (body: string, status = 200) => new Response(body, { headers: TEXT, status })

function cookieValue(request: Request, name: string): string | null {
  const header = request.headers.get('cookie')
  if (!header) {
    return null
  }
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=')
    if (key === name) {
      return rest.join('=')
    }
  }
  return null
}

export async function GET(request: Request): Promise<Response> {
  if (!isSetupAllowed()) {
    notFound()
  }

  const url = new URL(request.url)
  const error = url.searchParams.get('error')
  if (error) {
    return text(`Spotify refused the request: ${error}\n`, 400)
  }

  const code = url.searchParams.get('code')
  const state = url.searchParams.get('state')
  const expected = cookieValue(request, STATE_COOKIE)

  if (!code) {
    return text('No code in the callback. Start at /spotify/authorize.\n', 400)
  }
  if (!expected || state !== expected) {
    return text('State mismatch. Start again at /spotify/authorize.\n', 400)
  }

  const id = process.env.SPOTIFY_CLIENT_ID
  const secret = process.env.SPOTIFY_CLIENT_SECRET
  if (!id || !secret) {
    return text('SPOTIFY_CLIENT_ID or SPOTIFY_CLIENT_SECRET is not set.\n', 500)
  }

  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: new URLSearchParams({
      code,
      grant_type: 'authorization_code',
      redirect_uri: callbackUrl(request)
    }),
    cache: 'no-store'
  })

  if (!response.ok) {
    return text(`Token exchange failed: ${response.status} ${response.statusText}\n`, 502)
  }

  const data = (await response.json()) as { refresh_token?: string; scope?: string }
  if (!data.refresh_token) {
    return text('Spotify returned no refresh token. Re-run /spotify/authorize.\n', 502)
  }

  return new Response(
    [
      'Paste this into .env, then restart the dev server:',
      '',
      `SPOTIFY_REFRESH_TOKEN=${data.refresh_token}`,
      '',
      `Granted scopes: ${data.scope ?? 'unknown'}`,
      '',
      'This token does not expire on its own. Nothing was written to disk and',
      'nothing was logged, so this page is the only copy.',
      ''
    ].join('\n'),
    // Belt and braces: a secret on screen should not sit in any cache.
    { headers: { ...TEXT, 'Cache-Control': 'no-store' }, status: 200 }
  )
}
