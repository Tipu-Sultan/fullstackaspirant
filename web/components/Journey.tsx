import Link from 'next/link'
import { ArrowUpRight, Mail } from 'lucide-react'

export function JourneyLink() {
  return <Link className="inlineIcon" href="/journey">Our story <ArrowUpRight size={18}/></Link>
}

export function ContactLink() {
  return <Link className="button inlineIcon" href="/contact"><Mail size={18}/> Contact us</Link>
}
