import { describe, expect, it } from 'vitest'

import { callbackUrl, isLocalhost, onLoopbackIp } from './shared'

/**
 * Next's dev server reports its own configured hostname in `request.url`, so a
 * request to 127.0.0.1 arrives carrying a `request.url` of localhost. These
 * tests pin the request objects to that shape deliberately: it is the exact
 * situation that sent Spotify the one redirect URI it refuses.
 */
function request(hostHeader: string, path = '/spotify/authorize') {
  return new Request(`https://localhost:3000${path}`, { headers: { host: hostHeader } })
}

describe('callbackUrl', () => {
  it('follows the host the browser used, not the one request.url claims', () => {
    expect(callbackUrl(request('127.0.0.1:3000'))).toBe('https://127.0.0.1:3000/spotify/callback')
  })

  it('keeps a non-default port', () => {
    expect(callbackUrl(request('127.0.0.1:4321'))).toBe('https://127.0.0.1:4321/spotify/callback')
  })

  it('never invents a host when the header is missing', () => {
    const bare = new Request('https://127.0.0.1:3000/spotify/authorize')
    expect(callbackUrl(bare)).toBe('https://127.0.0.1:3000/spotify/callback')
  })

  it('honours a forwarded protocol, for anything sitting in front', () => {
    const proxied = new Request('http://localhost:3000/spotify/authorize', {
      headers: { host: 'wilfriedago.me', 'x-forwarded-proto': 'https' }
    })
    expect(callbackUrl(proxied)).toBe('https://wilfriedago.me/spotify/callback')
  })
})

describe('isLocalhost', () => {
  it('reads the host header rather than request.url', () => {
    expect(isLocalhost(request('localhost:3000'))).toBe(true)
    // The bug this guards: request.url says localhost, the browser said otherwise.
    expect(isLocalhost(request('127.0.0.1:3000'))).toBe(false)
  })

  it('leaves the production domain alone', () => {
    expect(isLocalhost(request('wilfriedago.me'))).toBe(false)
  })
})

describe('onLoopbackIp', () => {
  it('swaps only the hostname, keeping scheme, port and path', () => {
    expect(onLoopbackIp(request('localhost:3000'))).toBe('https://127.0.0.1:3000/spotify/authorize')
  })

  it('carries the query string across', () => {
    expect(onLoopbackIp(request('localhost:3000', '/spotify/callback?code=abc&state=xyz'))).toBe(
      'https://127.0.0.1:3000/spotify/callback?code=abc&state=xyz'
    )
  })

  it('is a fixed point, so the redirect cannot loop', () => {
    const moved = onLoopbackIp(request('localhost:3000'))
    const next = new Request(moved, { headers: { host: '127.0.0.1:3000' } })
    expect(isLocalhost(next)).toBe(false)
  })
})
