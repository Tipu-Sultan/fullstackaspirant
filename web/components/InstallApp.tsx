'use client'

import { useEffect, useState } from 'react'
import { Download } from 'lucide-react'

interface InstallEvent extends Event {
  prompt: () => Promise<void>
}

export default function InstallApp() {
  const [install, setInstall] = useState<InstallEvent>()
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return
    if (process.env.NODE_ENV !== 'production') {
      navigator.serviceWorker.getRegistration().then(reg => {
        if (reg?.active?.scriptURL === location.origin + '/sw.js') void reg.unregister()
      })
      return
    }
    void navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' })
      .catch(() => console.warn('Offline support is unavailable.'))
    const available = (event: Event) => {
      event.preventDefault()
      setInstall(event as InstallEvent)
    }
    const done = () => setInstall(undefined)
    window.addEventListener('beforeinstallprompt', available)
    window.addEventListener('appinstalled', done)
    return () => {
      window.removeEventListener('beforeinstallprompt', available)
      window.removeEventListener('appinstalled', done)
    }
  }, [])

  return install && <button className="installApp inlineIcon" onClick={async () => {
    setInstall(undefined)
    await install.prompt()
  }}><Download/> Install app</button>
}
