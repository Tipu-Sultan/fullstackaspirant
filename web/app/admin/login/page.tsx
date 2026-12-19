import { redirect } from 'next/navigation'
import { authenticated } from '../server'
import Login from './Login'

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ revocation?: string }> }) {
  if (await authenticated()) redirect('/admin')
  return <Login uncertain={(await searchParams).revocation === 'unknown'}/>
}
