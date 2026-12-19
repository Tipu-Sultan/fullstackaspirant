import { cookies } from 'next/headers'
import { adminRequest, cookieName } from '../server'

export async function POST(request: Request) {
  const origin = process.env.SITE_URL ? new URL(process.env.SITE_URL).origin : new URL(request.url).origin
  if (request.headers.get('origin') !== origin || !(await cookies()).has(cookieName))
    return Response.json({ error: 'Sign in again before uploading.' }, { status: 403 })
  const length = Number(request.headers.get('content-length'))
  if (!length || length > 4194304)
    return Response.json({ error: 'Images must be at most 4 MB.' }, { status: 413 })
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(request.headers.get('content-type') || ''))
    return Response.json({ error: 'Choose JPEG, PNG or WebP.' }, { status: 415 })
  try {
    const response = await adminRequest('images', 'POST', await request.blob())
    return Response.json(await response.json(), { status: response.status })
  } catch {
    return Response.json({ error: 'Image service unavailable.' }, { status: 503 })
  }
}
