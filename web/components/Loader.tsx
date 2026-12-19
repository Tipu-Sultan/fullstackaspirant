import { BookOpen, Lightbulb, Send } from 'lucide-react'

export default function Loader({ label = 'Gathering the next page…', compact = false }) {
  const Icon = compact ? Send : BookOpen
  return <span role="status" className={compact ? 'loader compact' : 'loader'}>
    <span aria-hidden className="thinking">
      {!compact && <Lightbulb/>}
      <Icon/>
      <span className="thoughts"><i/><i/><i/></span>
    </span>
    {!compact && <strong>Aspirant thinking…</strong>}
    <span>{label}</span>
  </span>
}
