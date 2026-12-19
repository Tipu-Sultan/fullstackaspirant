import type { JSONContent } from '@tiptap/core'
export type Lesson = {
  slug: string
  topic: string
  title: string
  summary: string
  body: string[]
  document?: JSONContent | null
}
export type Collection = {
  data: Omit<Lesson, 'body'>[]
  total: number
  limit: number
  page: number
}

export async function read<T>(path: string): Promise<T | null> {
  const origin = process.env.API_URL || 'http://localhost:4000'
  const response = await fetch(origin + '/api/v1/' + path, {
    cache: 'force-cache',
    next: { tags: [path.startsWith('showcase/') ? path.replace('/', '-') : 'library'] },
    signal: AbortSignal.timeout(30000)
  })
  if (response.status === 404) return null
  if (!response.ok) throw new Error('Library unavailable')
  return response.json()
}
