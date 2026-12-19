import { listItems, saveItem } from '../controllers/showcase'
import { uploadImage } from '../controllers/images'
import { Router, json, raw } from 'express'
import { rateLimit } from 'express-rate-limit'
import * as auth from '../controllers/auth'
import * as editor from '../controllers/editor'

const limit = (count: number) => rateLimit({
  windowMs: 15 * 60000, limit: count, standardHeaders: true, legacyHeaders: false,
  message: { error: 'Too many attempts. Try again in 15 minutes.' }
})

export const adminRoutes = Router()
adminRoutes.use(auth.ready)
adminRoutes.post('/login', limit(10), json({ limit: '2kb' }), auth.login)
adminRoutes.post('/verify', limit(30), json({ limit: '2kb' }), auth.verify)
adminRoutes.use(limit(1200), auth.requireAdmin, json({ limit: '256kb' }))
adminRoutes.post('/images', limit(60), raw({ type: ['image/jpeg','image/png','image/webp'], limit: '4mb', inflate: false }), uploadImage)
adminRoutes.get('/session', (_, res) => { res.json({ ok: true }) })
adminRoutes.post('/logout', auth.logout)
adminRoutes.get('/posts', editor.list)
adminRoutes.get('/posts/:id', editor.detail)
adminRoutes.post('/posts', editor.write)
adminRoutes.patch('/posts/:id', editor.write)

adminRoutes.get('/showcase/:kind', listItems(true))
adminRoutes.post('/showcase/:kind', saveItem)
adminRoutes.patch('/showcase/:kind/:id', saveItem)
