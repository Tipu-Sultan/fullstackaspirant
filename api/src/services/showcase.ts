import { Showcase, type Kind } from '../models/showcase'

export function normalizeLink(kind: Kind, input: string) {
  if (kind === 'projects' && !input) return ''
  try {
    const url = new URL(input)
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return null
    if (kind === 'projects') return url.href
    const host = url.hostname.replace(/^(www|m)\./, '')
    if (kind === 'instagram') {
      const match = url.pathname.match(/^\/(p|reel|tv)\/([\w-]{5,32})\/?$/)
      return host === 'instagram.com' && match ? 'https://www.instagram.com/' + match[1] + '/' + match[2] + '/' : null
    }
    const id = host === 'youtu.be' ? url.pathname.slice(1)
      : ['youtube.com','youtube-nocookie.com'].includes(host)
        ? url.pathname === '/watch' ? url.searchParams.get('v') : url.pathname.match(/^\/(shorts|embed|live)\/([\w-]{11})\/?$/)?.[2]
        : null
    return id && /^[\w-]{11}$/.test(id) ? 'https://www.youtube.com/watch?v=' + id : null
  } catch { return null }
}

export function parseItem(kind: Kind, value: unknown) {
  if (!value || typeof value !== 'object') return null
  const { title, description = '', stack = '', url = '', published } = value as Record<string, unknown>
  if (typeof title !== 'string' || !title.trim() || title.length > 180 ||
      typeof description !== 'string' || description.length > 600 ||
      typeof stack !== 'string' || stack.length > 200 ||
      typeof url !== 'string' || url.length > 512 || typeof published !== 'boolean') return null
  const link = normalizeLink(kind, url.trim())
  if (link === null || link.length > 512) return null
  return { title: title.trim(), description: description.trim(), stack: kind === 'projects' ? stack.trim() : '', url: link, published }
}

export function items(kind: Kind, admin: boolean) {
  return Showcase.find({ kind, removed: false, ...(admin ? {} : { published: true }) })
    .select(admin ? '-seedKey -removed' : 'title description stack url')
    .sort({ createdAt: -1, _id: -1 }).lean()
}
