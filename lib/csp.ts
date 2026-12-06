/** The only outside service the page talks to: the HaveIBeenPwned range API. */
export const PWNED_API_ORIGIN = 'https://api.pwnedpasswords.com'

/**
 * Builds the Content-Security-Policy for one request.
 *
 * - Scripts run only if they carry this request's nonce (a random one-time
 *   value), or were loaded by a script that does ('strict-dynamic'). An
 *   injected <script> has no nonce, so the browser refuses to run it.
 * - connect-src limits where the page can send data: this site and the
 *   breach-check API. Even a script that did run could not post passwords
 *   anywhere else.
 * - Style attributes stay allowed: the slider and tooltips position
 *   themselves with them, and they cannot run code.
 */
export function buildCsp(nonce: string, { dev = false } = {}): string {
  const directives = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ''}`,
    // The dev server injects CSS through <style> tags without the nonce.
    // Browsers ignore 'unsafe-inline' when a nonce is listed, so dev swaps one for the other.
    `style-src 'self' ${dev ? "'unsafe-inline'" : `'nonce-${nonce}'`}`,
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self' ${PWNED_API_ORIGIN}${dev ? ' ws:' : ''}`,
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(dev ? [] : ['upgrade-insecure-requests']),
  ]
  return directives.join('; ')
}

/** Headers that are the same on every response. */
export const STATIC_SECURITY_HEADERS = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'no-referrer' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
  },
]
