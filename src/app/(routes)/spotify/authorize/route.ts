import { notFound } from 'next/navigation'

import { SPOTIFY_SCOPES } from '~/lib/spotify'

import { STATE_COOKIE, callbackUrl, isLocalhost, isSetupAllowed, onLoopbackIp } from '../shared'

const TEXT = { 'Content-Type': 'text/plain; charset=utf-8' }

/**
 * Step one of the one-time authorisation: hand the browser to Spotify.
 *
 * Open `/spotify/authorize` once, approve the scopes, and the callback prints a
 * refresh token to paste into `.env`. Spotify's refresh tokens do not expire on
 * their own, so this is done once per machine-lifetime rather than per deploy —
 * which is why both routes refuse to exist outside development.
 */
export function GET(request: Request): Response {
  if (!isSetupAllowed()) {
    notFound()
  }

  /*
   * Spotify refuses `localhost` outright. Move the browser to the loopback IP
   * before anything else happens, so the state cookie and the redirect URI are
   * written on the host that will still be current when Spotify sends the
   * browser back.
   */
  if (isLocalhost(request)) {
    return new Response(null, { status: 302, headers: { Location: onLoopbackIp(request) } })
  }

  const id = process.env.SPOTIFY_CLIENT_ID
  if (!id) {
    return new Response('SPOTIFY_CLIENT_ID is not set.\n', { status: 500, headers: TEXT })
  }

  /*
   * A random state, echoed back by Spotify and checked against a cookie the
   * browser sends with the callback. Without it, a link someone else crafted
   * could complete this flow in your browser and bind your site to their
   * account.
   */
  const state = crypto.randomUUID()
  const url = new URL('https://accounts.spotify.com/authorize')
  url.searchParams.set('client_id', id)
  url.searchParams.set('response_type', 'code')
  url.searchParams.set('redirect_uri', callbackUrl(request))
  url.searchParams.set('scope', SPOTIFY_SCOPES.join(' '))
  url.searchParams.set('state', state)
  // Forces the consent screen, so re-running this always yields a fresh token.
  url.searchParams.set('show_dialog', 'true')

  return new Response(null, {
    status: 302,
    headers: {
      Location: url.toString(),
      'Set-Cookie': `${STATE_COOKIE}=${state}; Path=/spotify; HttpOnly; SameSite=Lax; Max-Age=600`
    }
  })
}
