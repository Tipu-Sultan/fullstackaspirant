import type { NextConfig } from 'next'

const config: NextConfig = {
  async headers() {
    return [{
      source: '/sw.js',
      headers: [
        { key: 'Cache-Control', value: 'no-cache, must-revalidate' },
        { key: 'Content-Type', value: 'application/javascript; charset=utf-8' }
      ]
    }, {
      source: '/admin/:path*',
      headers: [
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'" },
        { key: 'Referrer-Policy', value: 'no-referrer' },
        { key: 'X-Robots-Tag', value: 'noindex, nofollow' }
      ]
    }]
  }
}

export default config
