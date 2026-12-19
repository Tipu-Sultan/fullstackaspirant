'use server'

import { cookies, headers } from 'next/headers'
import { revalidatePath, revalidateTag } from 'next/cache'
import { adminRequest, cookieName, options } from './server'

async function sameOrigin() {
  const h = await headers()
  const origin = h.get('origin')
  if (!origin || origin === 'null') return false
  const expected = process.env.SITE_URL ? new URL(process.env.SITE_URL).origin :
    (process.env.NODE_ENV === 'production' ? 'https://' : 'http://') + h.get('host')
  return origin === expected
}

const unavailable = { error: 'Could not reach the admin API. Check the connection and try again.' }

export async function signIn(step: 'login' | 'verify', value: string): Promise<{ error?: string }> {
  if (!await sameOrigin() || typeof value !== 'string' || value.length > 64 || !['login','verify'].includes(step)) return { error: 'Invalid sign-in request.' }
  const jar = await cookies()
  const challengeName = cookieName + '-challenge'
  try {
    const data = step === 'login' ? { key: value } : { code: value, challenge: jar.get(challengeName)?.value }
    const res = await adminRequest(step, 'POST', data)
    const result = await res.json()
    if (!res.ok) return { error: result.error || 'Sign-in failed.' }
    if (step === 'login') {
      jar.set(challengeName, result.challenge, { ...options, maxAge: 300 })
    } else {
      jar.set(challengeName, '', { ...options, maxAge: 0 })
      jar.set(cookieName, result.token, { ...options, maxAge: 28800 })
    }
    return {}
  } catch {
    return unavailable
  }
}

export async function signOut(all: boolean) {
  if (!await sameOrigin()) return false
  let revoked = false
  try {
    const res = await adminRequest('logout', 'POST', { all })
    revoked = res.ok
  } catch {
    // Clear the local cookie even when the API is offline.
  }
  const jar = await cookies()
  jar.set(cookieName, '', { ...options, maxAge: 0 })
  return revoked
}

export async function studioRequest(path: string, data?: unknown) {
  if (typeof path !== 'string' || !/^(?:posts(?:\/[a-f0-9]{24}|\?[^#]{0,2000})?|showcase\/(?:youtube|instagram|projects)(?:\/[a-f0-9]{24})?)$/.test(path) ||
      (data !== undefined && (path.includes('?') || !await sameOrigin()))) {
    return { error: 'Invalid request.' }
  }
  const method = data === undefined ? 'GET' : /\/[a-f0-9]{24}$/.test(path) ? 'PATCH' : 'POST'
  try {
    // Preserve editor attributes through the server action transport.
    if (data && typeof data === 'object' && 'post' in data && data.post &&
        typeof data.post === 'object' && 'document' in data.post && typeof data.post.document === 'string') {
      data.post.document = JSON.parse(data.post.document)
    }
    const res = await adminRequest(path, method, data)
    if (res.status === 401) return { error: 'Session expired. Sign in again.', expired: true }
    const result = await res.json()
    if (!res.ok) return { error: result.error || 'Request failed.' }
    if (data !== undefined && path.startsWith('showcase/')) {
      const kind = path.split('/')[1]
      revalidateTag('showcase-' + kind, { expire: 0 })
      revalidatePath('/' + kind)
    } else if (data !== undefined) {
      revalidateTag('library', { expire: 0 })
      revalidatePath('/lessons', 'layout')
      revalidatePath('/sitemap.xml')
    }
    return { result }
  } catch {
    return unavailable
  }
}
