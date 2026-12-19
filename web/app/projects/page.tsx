import { ArrowUpRight, CodeXml } from 'lucide-react'
import { connection } from 'next/server'
import { seo } from '../../lib/seo'
import { read } from '../data'
import type { Entry } from '../../lib/showcase'

export const metadata = seo('/projects', 'Projects', 'Explore full-stack applications, their technology stacks and live demos from FullStack Aspirant.')

export default async function Projects() {
  await connection()
  const result = await read<{ items: Entry[] }>('showcase/projects')
  if (!result) throw new Error('Projects unavailable')
  return <section className="projectsPage">
    <small className="inlineIcon"><CodeXml/> Software development</small>
    <h1>Project gallery</h1>
    <p>Explore the technology behind each build and try the available demos.</p>
    <div className="projectCards">
      {result.items.map((entry, index) => <div key={entry._id} className="projectTile">
        <div className="row"><span>{String(index + 1).padStart(2, '0')}</span><CodeXml/></div>
        <h2>{entry.title}</h2>
        <p>{entry.description}</p>
        <div>{entry.stack.split(',').map(tag => tag.trim()).filter(Boolean).map((tag,i) => <span key={i}>{tag}</span>)}</div>
        {entry.url && <a className="inlineIcon" href={entry.url} target="_blank" rel="noopener noreferrer">Live demo <ArrowUpRight/></a>}
      </div>)}
    </div>
    {!result.items.length && <p>Projects will appear here once published.</p>}
  </section>
}
