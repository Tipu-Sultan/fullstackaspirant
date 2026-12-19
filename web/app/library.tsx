'use client'

import { useSearchParams } from 'next/navigation'
import { Search, MoveUpRight, ArrowLeft, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import Art from './art'
import type { Collection } from './data'

const limit = 9

export default function Library({ entries }: { entries: Collection['data'] }) {
  const params = useSearchParams()
  const q = (params.get('q') || '').trim().slice(0, 100)
  const topics = [...new Set(entries.map(item => item.topic))].sort()
  const selected = params.get('topic')?.toLowerCase()
  const topic = topics.find(item => item.toLowerCase() === selected) || ''
  const matches = entries.filter(item => (!topic || item.topic === topic) &&
    [item.title, item.summary, item.topic].some(field => field.toLowerCase().includes(q.toLowerCase())))
  const pages = Math.max(1, Math.ceil(matches.length / limit))
  const page = Math.min(pages, Math.max(1, Math.floor(Number(params.get('page')) || 1)))
  const data = matches.slice((page - 1) * limit, page * limit)

  function filter(subject: string, search = q, number = 1) {
    const query = new URLSearchParams()
    if (subject) query.set('topic', subject)
    if (search) query.set('q', search)
    if (number > 1) query.set('page', String(number))
    const url = '/lessons' + (query.size ? '?' + query : '')
    if (url !== location.pathname + location.search) window.history.pushState(null, '', url)
    if (number !== page) document.getElementById('libraryHeading')?.scrollIntoView()
  }

  return <>
    <div className="row">
      <h1 id="libraryHeading">Lesson library</h1>
      <form noValidate key={q} onSubmit={event => {
        event.preventDefault()
        filter(topic, String(new FormData(event.currentTarget).get('q')).trim())
      }}>
        <input type="search" name="q" defaultValue={q} maxLength={100}
          aria-label="Search lessons" placeholder="Search lessons"/>
        <button className="inlineIcon"><Search size={17}/>Search</button>
      </form>
    </div>
    <nav className="chips" aria-label="Subjects">
      {['', ...topics].map(subject =>
        <button key={subject} type="button" aria-pressed={subject === topic}
          onClick={() => filter(subject)}>{subject || 'All'}</button>)}
    </nav>
    <div role="status" className="resultCount">{matches.length} {matches.length === 1 ? 'lesson' : 'lessons'} · Page {page} of {pages}</div>
    <div className="grid">
      {data.map(item => <Link prefetch={false} className="card" key={item.slug} href={'/lessons/' + item.slug}>
        <Art topic={item.topic}/>
        <div><small>{item.topic} <MoveUpRight size={17} aria-hidden/></small><h3>{item.title}</h3><p>{item.summary}</p></div>
      </Link>)}
    </div>
    {!data.length && <p>No matching lessons. <button onClick={() => filter('', '')}>Reset filters</button></p>}
    {pages > 1 && <nav aria-label="Pagination">
      {page > 1 && <button onClick={() => filter(topic, q, page - 1)}><ArrowLeft/> Previous</button>}
      {page < pages && <button onClick={() => filter(topic, q, page + 1)}>Next <ArrowRight/></button>}
    </nav>}
  </>
}
