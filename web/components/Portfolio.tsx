import { MoveUpRight, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import Art from '../app/art'
import { subjects } from '../lib/subjects'

export function SubjectShelf() {
  return <section id="subjects">
    <div className="row">
      <h2>Explore the library</h2>
      <Link href="/lessons">All lessons <MoveUpRight size={17} aria-hidden/></Link>
    </div>
    <div className="shelf">
      {subjects.map(({ name }) => <Link key={name} href={'/lessons?topic=' + name}>
        <Art topic={name}/>
        <span>{name} <i><MoveUpRight size={17} aria-hidden/></i></span>
      </Link>)}
    </div>
  </section>
}

export function QuickReads() {
  return <section className="reads">
    <small>Quick reads</small>
    <h2>Five questions, five subjects</h2>
    {subjects.map(({ name, question, answer }) => <details key={name}>
      <summary><small>{name}</small>{question}</summary>
      <div><p>{answer}</p><Link href={'/lessons?topic=' + name}>Explore {name.toLowerCase()} <ArrowRight size={17} aria-hidden/></Link></div>
    </details>)}
  </section>
}
