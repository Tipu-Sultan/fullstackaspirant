import { adminRoutes } from './admin'
import { Router } from 'express'
import { contactRoutes } from './contact'
import { libraryRoutes } from './library'

export const routes = Router()
routes.use('/admin', adminRoutes)
routes.use('/contact', contactRoutes)
routes.use(libraryRoutes)
