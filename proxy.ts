import { NextResponse, type NextRequest } from 'next/server'
import { buildCsp } from '~/lib/csp'

/**
 * Gives every page request a fresh nonce and the matching CSP. Next.js reads
 * the nonce from the request's CSP header and adds it to its own scripts.
 */
export function proxy(request: NextRequest) {
  const nonce = btoa(crypto.randomUUID())
  const csp = buildCsp(nonce, { dev: process.env.NODE_ENV === 'development' })

  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-nonce', nonce)
  requestHeaders.set('Content-Security-Policy', csp)

  const response = NextResponse.next({ request: { headers: requestHeaders } })
  response.headers.set('Content-Security-Policy', csp)
  return response
}

export const config = {
  // Pages only: static files, the wordlist and prefetches don't need a nonce.
  matcher: [
    {
      source: '/((?!_next/static|_next/image|favicon.ico|icon.svg|opengraph-image|words.json|screenshots/).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
}
