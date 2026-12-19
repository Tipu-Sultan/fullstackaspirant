import InstallApp from './InstallApp'
import { MoveUpRight } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { channels } from '../lib/channels'
import { subjects } from '../lib/subjects'

export function Brand() {
  return <Link className="brand" href="/">
    <Image src="/logo.png" alt="" width={52} height={52}/>
    <span>FullStack <em>Aspirant</em></span>
  </Link>
}

export default function Footer() {
  return <footer>
    <div className="columns">
      <div><Brand/><p>Software development and general studies, one question at a time.</p></div>
      <nav aria-label="Explore">
        <small>Explore</small>
        <Link href="/journey">Our story</Link>
        <Link href="/contact">Contact us</Link>
        <Link href="/about">About</Link>
        <Link href="/projects">Projects</Link>
        <Link href="/#study">Study notes</Link>
        <Link href="/#channels">Channels</Link>
        <Link href="/lessons">Lesson library</Link>
      </nav>
      <nav aria-label="Subjects in footer">
        <small>Subjects</small>
        {subjects.map(({ name }) => <Link href={'/lessons?topic=' + name} key={name}>{name}</Link>)}
      </nav>
      <nav aria-label="Social profiles">
        <small>Follow us</small>
        <InstallApp/>
        {Object.values(channels).map(channel =>
          <a href={channel.url} key={channel.name}>{channel.name} <MoveUpRight size={17} aria-hidden/></a>)}
      </nav>
    </div>
    <div className="row">© {new Date().getFullYear()} FullStack Aspirant</div>
  </footer>
}

