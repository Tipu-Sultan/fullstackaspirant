import { origin } from '../lib/seo'

export default function robots() {
  return { rules: { userAgent: '*', allow: '/', disallow: '/admin/' }, sitemap: new URL('/sitemap.xml', origin).href }
}
