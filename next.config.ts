import type { NextConfig } from 'next'
import { STATIC_SECURITY_HEADERS } from './lib/csp'

const nextConfig: NextConfig = {
  async headers() {
    // The Content-Security-Policy itself is set per request in proxy.ts.
    return [{ source: '/(.*)', headers: STATIC_SECURITY_HEADERS }]
  },
}

export default nextConfig
