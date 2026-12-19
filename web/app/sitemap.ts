import { origin } from '../lib/seo'
import { read, type Collection } from './data'

export const dynamic = 'force-dynamic'

export default async function sitemap() {
  const paths = ['/', '/projects', '/journey', '/about', '/contact', '/instagram', '/youtube', '/lessons']
  try {
    const index = await read<Pick<Collection, 'data'>>('lesson-index')
    if (index) paths.push(...index.data.map(item => '/lessons/' + item.slug))
  } catch {
    console.warn('Lesson sitemap temporarily incomplete')
  }
  return paths.map(path => ({ url: new URL(path, origin).href }))
}
