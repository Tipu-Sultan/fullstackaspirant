import { connection } from 'next/server'
import Library from '../library'
import { read, type Collection } from '../data'
import { seo } from '../../lib/seo'

export const metadata = seo('/lessons', 'Lesson library', 'Search notes on software development, Indian polity, history, economics and geography.')

export default async function Lessons() {
  await connection()
  const result = await read<Pick<Collection, 'data'>>('lesson-index')
  if (!result) throw new Error('Library unavailable')
  return <Library entries={result.data}/>
}
