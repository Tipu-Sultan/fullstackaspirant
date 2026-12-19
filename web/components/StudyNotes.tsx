import Link from 'next/link'
import { ArrowUpRight, Landmark, Map, History, ChartNoAxesCombined } from 'lucide-react'

const notes = [
  { topic: 'Polity', Icon: Landmark, title: 'Rights and remedies',
    note: 'Compare Articles 32 and 226. Which court can you approach, and which rights can it protect?' },
  { topic: 'Geography', Icon: Map, title: 'Monsoons on a map',
    note: 'Trace the Arabian Sea branch across the Western Ghats, then mark where the rain shadow begins.' },
  { topic: 'History', Icon: History, title: 'The road to Dandi',
    note: 'Put the Salt March on a timeline and connect the tax on an everyday necessity to civil disobedience.' },
  { topic: 'Economics', Icon: ChartNoAxesCombined, title: 'Prices and inflation',
    note: 'Use the same grocery basket over two years to see why a lower inflation rate can still mean higher prices.' }
]

export default function StudyNotes() {
  return <section id="study">
    <small>General studies</small>
    <h2>Inside the study notebook</h2>
    <div className="notebook">
      {notes.map(({ topic, Icon, title, note }) =>
        <Link href={'/lessons?topic=' + topic} key={topic}>
          <div className="row"><small className="inlineIcon"><Icon/>{topic}</small><ArrowUpRight/></div>
          <h3>{title}</h3><p>{note}</p>
        </Link>)}
    </div>
  </section>
}
