export const sections = {
  projects: { label: 'Projects', item: 'project' },
  youtube: { label: 'YouTube', item: 'video' },
  instagram: { label: 'Instagram', item: 'post or reel' }
}

export type Kind = keyof typeof sections
export type Entry = {
  _id: string
  __v: number
  title: string
  description: string
  stack: string
  url: string
  published: boolean
}

export function embedLink(kind: Kind, value: string) {
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || url.port || url.username || url.password) return ''
    const host = url.hostname.replace(/^(www|m)\./, '')
    if (kind === 'projects') return url.href
    if (kind === 'instagram') {
      const path = url.pathname.match(/^\/(p|reel|tv)\/([\w-]{5,32})\/?$/)
      return host === 'instagram.com' && path ? 'https://www.instagram.com/' + path[1] + '/' + path[2] + '/embed/' : ''
    }
    const id = host === 'youtu.be' ? url.pathname.slice(1)
      : ['youtube.com', 'youtube-nocookie.com'].includes(host)
        ? url.pathname === '/watch' ? url.searchParams.get('v') : url.pathname.match(/^\/(shorts|embed|live)\/([\w-]{11})\/?$/)?.[2]
        : null
    return id && /^[\w-]{11}$/.test(id) ? 'https://www.youtube-nocookie.com/embed/' + id : ''
  } catch { return '' }
}
