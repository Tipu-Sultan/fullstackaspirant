'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { ArrowUp } from 'lucide-react'

export default function ScrollTop() {
  const path = usePathname()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const header = document.querySelector('main .hero') || document.getElementById('top')
    if (!header) return
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(!entry.isIntersecting && entry.boundingClientRect.bottom <= 0)
    })
    observer.observe(header)
    return () => observer.disconnect()
  }, [path])

  if (!visible || path.startsWith('/admin')) return null
  return <button className="scrollTop" type="button" aria-label="Back to top" onClick={() => {
    document.getElementById('top')?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }}><ArrowUp aria-hidden/></button>
}
