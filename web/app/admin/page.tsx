import { redirect } from 'next/navigation'
import { authenticated } from './server'
import Dashboard from './Dashboard'

export default async function StudioPage() {
  if (!await authenticated()) redirect('/admin/login')
  return <Dashboard/>
}
