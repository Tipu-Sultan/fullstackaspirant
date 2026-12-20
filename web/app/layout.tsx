import ScrollTop from '../components/ScrollTop'
import MobileNav from '../components/MobileNav'
import type { Viewport } from 'next'
import { PanelsTopLeft, BookOpen, Route, Mail, UserRound } from 'lucide-react'
import { origin } from '../lib/seo'
import { channels } from '../lib/channels'
import Link from 'next/link'
import Footer, { Brand } from '../components/Footer'

import './style.css'
import './portfolio.css'
import './motion.css'
import './responsive.css'
import './launch.css'
import './reading.css'
import './catalog.css'

export const viewport: Viewport = { viewportFit: 'cover', themeColor: '#faf9f3' }

export const metadata = {
  metadataBase: origin,
  verification: {
    google: 'MgAlLUfNQ_EqUemSJdUo_t6xAWPCvcvQEQkMO4LJBho',
  },
  authors: [{ name: 'FullStack Aspirant' }],
  title: { default: 'FullStack Aspirant', template: '%s | FullStack Aspirant' },
  description: 'Software development and general studies from FullStack Aspirant.',
  icons: { icon: '/logo.png', apple: '/apple-touch-icon.png' },
  appleWebApp: { capable: true, title: 'FullStack Aspirant', statusBarStyle: 'default' }
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
      '@context': 'https://schema.org', '@type': 'Organization', name: 'FullStack Aspirant',
      url: origin.href, sameAs: Object.values(channels).map(c => c.url)
    }).replace(/</g, '\\u003c') }}/>
    <div aria-hidden="true" className="appSplash">
      <img src="/icon-192.png" width="112" height="112" alt=""/>
      <strong>FullStack <em>Aspirant</em></strong>
      <small>Software Developer &amp; Aspirant</small>
    </div>
    <header id="top" tabIndex={-1}>
      <Brand/>
      <nav aria-label="Main">
        <Link prefetch={false} href="/lessons"><BookOpen size={17} aria-hidden/>Lessons</Link>
        <Link href="/projects"><PanelsTopLeft size={17} aria-hidden/>Projects</Link>
        <Link href="/journey"><Route size={17} aria-hidden/>Our story</Link>
        <Link href="/contact"><Mail size={17} aria-hidden/>Contact us</Link>
        <Link href="/about"><UserRound size={17} aria-hidden/>About</Link>
      </nav>
    </header>
    <ScrollTop/>
    <main>{children}</main>
    <Footer/>
    <MobileNav/>
  </body></html>
}


