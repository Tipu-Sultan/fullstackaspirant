'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useRef } from 'react'
import { BookOpen, House, Route, Mail, Menu, X, UserRound, PanelsTopLeft } from 'lucide-react'

const tabs = [
  { href: '/', label: 'Home', icon: House },
  { href: '/lessons', label: 'Lessons', icon: BookOpen },
  { href: '/journey', label: 'Story', icon: Route },
  { href: '/contact', label: 'Contact', icon: Mail }
]
const more = [
  { href: '/projects', label: 'Projects', icon: PanelsTopLeft },
  { href: '/#study', label: 'Study notes', icon: BookOpen },
  { href: '/about', label: 'About', icon: UserRound },
]

export default function MobileNav() {
  const path = usePathname()
  const sheet = useRef<HTMLDialogElement>(null)
  const active = (href: string) => path === href || path.startsWith(href + '/')
  const close = () => sheet.current?.close()
  return <>
    <nav className="dock" aria-label="Mobile navigation">
      {tabs.map(({ href, label, icon: Icon }) =>
        <Link key={href} href={href} prefetch={false} aria-current={active(href) ? 'page' : undefined}>
          <Icon aria-hidden/>{label}
        </Link>)}
      <button type="button" aria-haspopup="dialog" data-active={more.some(item => active(item.href))}
        onClick={() => sheet.current?.showModal()}><Menu aria-hidden/>More</button>
    </nav>
    <dialog className="moreSheet" ref={sheet} aria-label="More pages"
      onClick={event => { if (event.target === event.currentTarget) close() }}>
      <div>
        <div className="row"><strong>Explore FullStack Aspirant</strong>
          <button type="button" aria-label="Close menu" onClick={close}><X/></button>
        </div>
        {more.map(({ href, label, icon: Icon }) =>
          <Link key={href} href={href} onClick={close}><Icon aria-hidden/>{label}</Link>)}
      </div>
    </dialog>
  </>
}
