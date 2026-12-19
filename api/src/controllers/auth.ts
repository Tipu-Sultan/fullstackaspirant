import type { RequestHandler } from 'express'
import * as auth from '../services/auth'

export const ready: RequestHandler = (_, res, next) => {
  res.set('Cache-Control', 'private, no-store')
  if (!auth.configured()) {
    res.status(503).json({ error: 'Admin sign-in is not configured.' })
    return
  }
  next()
}

export const login: RequestHandler = async (req, res) => {
  const challenge = await auth.beginLogin(req.body?.key)
  if (!challenge) res.status(401).json({ error: 'Access key did not match. Use the current ADMIN_ACCESS_KEY value from your API environment.' })
  else res.json({ challenge })
}

export const verify: RequestHandler = async (req, res) => {
  const token = await auth.verifyLogin(req.body?.challenge, req.body?.code)
  if (!token) res.status(401).json({ error: 'Invalid or expired code. Request a new code after five attempts.' })
  else res.json({ token })
}

export const requireAdmin: RequestHandler = async (req, res, next) => {
  const token = req.get('authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1]
  const active = token && await auth.session(token)
  if (!active) {
    res.status(401).json({ error: 'Your session has expired. Sign in again.' })
    return
  }
  res.locals.sessionId = active.id
  next()
}

export const logout: RequestHandler = async (req, res) => {
  await auth.signOut(res.locals.sessionId, req.body?.all === true)
  res.json({ ok: true })
}
