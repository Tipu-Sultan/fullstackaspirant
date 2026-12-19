import 'server-only'
import { cookies } from 'next/headers'

const secure = process.env.NODE_ENV === 'production'
export const cookieName = secure ? '__Host-aspirant' : 'aspirant-dev'
export const options = { secure, httpOnly: true, sameSite: 'strict' as const, path: '/' }

export async function adminRequest(path: string, method = 'GET', data?: unknown) {
  const base = new URL(process.env.API_URL || 'http://localhost:4000')
  if (secure && base.protocol !== 'https:' && !['localhost','127.0.0.1'].includes(base.hostname))
    throw new Error('Admin API requires HTTPS')
  const token = (await cookies()).get(cookieName)?.value
  const uploading = data instanceof Blob
  return fetch(base.origin + '/api/v1/admin/' + path, {
    method, cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(40000),
    headers: {
      'Content-Type': uploading ? data.type : 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {})
    },
    body: uploading ? data : data ? JSON.stringify(data) : undefined
  })
}

export async function authenticated() {
  if (!(await cookies()).has(cookieName)) return false
  try {
    return (await adminRequest('session')).ok
  } catch {
    return false
  }
}
