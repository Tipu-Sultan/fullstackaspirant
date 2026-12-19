import { Router, json } from 'express'
import { rateLimit } from 'express-rate-limit'
import { contact } from '../controllers/contact'

const limit = rateLimit({
  windowMs: 15 * 60000, limit: 5, standardHeaders: true, legacyHeaders: false,
  message: { error: 'Too many attempts' }
})

export const contactRoutes = Router()
contactRoutes.post('/', limit, json({ limit: '16kb' }), contact)
