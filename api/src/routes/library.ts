import { listItems } from '../controllers/showcase'
import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { topics, list, detail, index } from '../controllers/library'

export const libraryRoutes = Router()
libraryRoutes.use(rateLimit({
  windowMs: 60000, limit: 300, standardHeaders: true, legacyHeaders: false,
  message: { error: 'Too many requests' }
}))
libraryRoutes.get('/showcase/:kind', listItems(false))
libraryRoutes.get('/topics', topics)
libraryRoutes.get('/lessons', list)
libraryRoutes.get('/lessons/:slug', detail)

libraryRoutes.get('/lesson-index', index)
