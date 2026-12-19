import PostBody from '../../../components/PostBody'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { cache } from 'react'
import { seo } from '../../../lib/seo'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { read, type Lesson } from '../../data'
import Art from '../../art'

type Props = { params: Promise<{ slug: string }> }

const getLesson = cache(async (slug: string) => {
  if (!/^[a-z0-9-]{1,100}$/.test(slug)) notFound()
  const result = await read<{ data: Lesson }>('lessons/' + slug)
  if (!result) notFound()
  return result.data
})

export async function generateMetadata({ params }: Props) {
  const lesson = await getLesson((await params).slug)
  return seo('/lessons/' + lesson.slug, lesson.title, lesson.summary)
}

export default async function Page({ params }: Props) {
  const lesson = await getLesson((await params).slug)
  return <article className="lessonPage">
    <Link href="/lessons"><ArrowLeft size={17} aria-hidden/> Lesson library</Link>
    <Art topic={lesson.topic}/>
    <small>{lesson.topic}</small><h1>{lesson.title}</h1>
    <PostBody document={lesson.document} body={lesson.body}/>
    <Link href={'/lessons?topic=' + encodeURIComponent(lesson.topic)}>More in {lesson.topic} <ArrowRight size={17} aria-hidden/></Link>
  </article>
}
