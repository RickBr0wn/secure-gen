import { STATIC_SECURITY_HEADERS } from './lib/csp.ts'

/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    // The Content-Security-Policy itself is set per request in proxy.ts.
    return [{ source: '/(.*)', headers: STATIC_SECURITY_HEADERS }]
  },
}

export default nextConfig
