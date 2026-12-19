import Dialogs from './Dialogs'
import Link from 'next/link'
import { Brand } from '../../components/Footer'
import './studio.css'

export const metadata = { title: 'Publishing studio', robots: { index: false, follow: false } }

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="studio">
    <div className="row studioTop"><Brand/><Link href="/">View website ↗</Link></div>
    <Dialogs>{children}</Dialogs>
  </div>
}
