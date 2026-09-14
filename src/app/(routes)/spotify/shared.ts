/**
 * Shared by the two setup routes.
 *
 * Both exist only to obtain a refresh token, which is a development-time task:
 * in production they 404, so there is no public endpoint that will trade a code
 * for a token using this site's client secret.
 */

export const STATE_COOKIE = 'spotify_oauth_state'

export function isSetupAllowed(): boolean {
  return process.env.NODE_ENV !== 'production'
}

/**
 * The origin the browser actually used.
 *
 * `request.url` is not it. Next's dev server fills that in from the hostname it
 * was configured with, so a request to `https://127.0.0.1:3000` arrives with a
 * `request.url` of `https://localhost:3000` — verified, not assumed. Deriving
 * the redirect URI from it therefore sent Spotify the one host it refuses, on
 * every attempt, whichever address was typed.
 *
 * The `Host` header is what the browser sent. Trusting it would be a question
 * worth asking on a public route; these two 404 outside development, so the
 * only person who can set it is the one running the server.
 */
function requestOrigin(request: Request): URL {
  const fallback = new URL(request.url)
  const host = request.headers.get('host') ?? fallback.host
  const forwardedProto = request.headers.get('x-forwarded-proto')
  return new URL(`${forwardedProto ? `${forwardedProto}:` : fallback.protocol}//${host}`)
}

/**
 * The loopback host Spotify accepts.
 *
 * Their rule is explicit: "localhost is not allowed as redirect URI — if you
 * are using a loopback address, use the explicit IPv4 or IPv6". The scheme is
 * not what decides it, so even `https://localhost:3000` is refused, with an
 * error that reads `Insecure` and sends you looking at the wrong thing.
 *
 * `next dev --experimental-https` answers on both names, so the flow is simply
 * moved to the one that works.
 */
export const LOOPBACK_HOST = '127.0.0.1'

export function isLocalhost(request: Request): boolean {
  return requestOrigin(request).hostname === 'localhost'
}

/**
 * This same request, on the loopback IP.
 *
 * The whole flow has to move, not just the redirect URI: the state cookie is
 * set per host, and one written on `localhost` is not sent back to
 * `127.0.0.1`, which would turn a working authorisation into a state mismatch.
 */
export function onLoopbackIp(request: Request): string {
  const { pathname, search } = new URL(request.url)
  const url = requestOrigin(request)
  url.hostname = LOOPBACK_HOST
  url.pathname = pathname
  url.search = search
  return url.toString()
}

/**
 * The redirect URI, derived from the request rather than configured.
 *
 * Spotify matches this string exactly against the list registered on the app,
 * so it has to be the origin the browser actually used — `127.0.0.1` and the
 * production domain are different entries there.
 */
export function callbackUrl(request: Request): string {
  return new URL('/spotify/callback', requestOrigin(request)).toString()
}
