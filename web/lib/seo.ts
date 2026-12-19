import type { Metadata } from 'next'

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL
export const origin = new URL(process.env.SITE_URL || (host ? 'https://' + host : 'http://localhost:3000'))

export function seo(path: string, title: string, description: string): Metadata {
  const url = new URL(path, origin)
  const images = [new URL('/logo.png', origin)]
  return {
    title, description, alternates: { canonical: url },
    openGraph: { title, description, url, images, siteName: 'FullStack Aspirant', type: 'website' },
    twitter: { card: 'summary', title, description, images }
  }
}
