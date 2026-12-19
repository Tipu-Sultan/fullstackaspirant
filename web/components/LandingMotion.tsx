'use client'

import { useEffect, type ReactNode } from 'react'
import { inView, stagger, useAnimate, useReducedMotion } from 'framer-motion'

export default function LandingMotion({ children }: { children: ReactNode }) {
  const [scope, animate] = useAnimate<HTMLDivElement>()
  const reduce = useReducedMotion()
  useEffect(() => {
    if (reduce || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const hero = scope.current.querySelectorAll('.hero > div > *, .hero > svg')
    animate(hero, { y: [12, 0], opacity: [.65, 1] }, {
      duration: .42, delay: stagger(.065), ease: 'easeOut'
    })
    return inView(scope.current.querySelectorAll('section'), section => {
      const cards = section.querySelectorAll('.notebook a, .shelf > a, .panel, details')
      animate(cards.length ? cards : Array.from(section.children), {
        opacity: [.6, 1], y: [18, 0]
      }, { duration: .44, ease: 'easeOut', delay: stagger(.055) })
    }, { margin: '0px 0px -4% 0px' })
  }, [scope, animate, reduce])
  return <div ref={scope}>{children}</div>
}
