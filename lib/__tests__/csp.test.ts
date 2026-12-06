import { describe, expect, it } from 'vitest'
import { buildCsp, PWNED_API_ORIGIN } from '../csp'

const directive = (csp: string, name: string) =>
  csp.split('; ').find(d => d.split(' ')[0] === name)

describe('buildCsp', () => {
  const csp = buildCsp('abc123')

  it('only runs scripts carrying the nonce', () => {
    expect(directive(csp, 'script-src')).toBe("script-src 'self' 'nonce-abc123' 'strict-dynamic'")
    expect(directive(csp, 'script-src')).not.toContain('unsafe')
  })

  it('only lets the page send data to itself and the breach API', () => {
    expect(directive(csp, 'connect-src')).toBe(`connect-src 'self' ${PWNED_API_ORIGIN}`)
  })

  it('blocks plugins, framing and base-tag tricks', () => {
    expect(directive(csp, 'object-src')).toBe("object-src 'none'")
    expect(directive(csp, 'frame-ancestors')).toBe("frame-ancestors 'none'")
    expect(directive(csp, 'base-uri')).toBe("base-uri 'none'")
  })

  it('relaxes only what the dev server needs', () => {
    const dev = buildCsp('n', { dev: true })
    expect(directive(dev, 'script-src')).toContain("'unsafe-eval'")
    expect(directive(dev, 'connect-src')).toContain('ws:')
    expect(directive(dev, 'style-src')).toBe("style-src 'self' 'unsafe-inline'")
    expect(directive(csp, 'style-src')).toBe("style-src 'self' 'nonce-abc123'")
    expect(dev).not.toContain('upgrade-insecure-requests')
    expect(csp).toContain('upgrade-insecure-requests')
  })
})
