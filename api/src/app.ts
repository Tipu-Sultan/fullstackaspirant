import express, { type ErrorRequestHandler } from 'express'
import cors from 'cors'
import helmet from 'helmet'
import mongoose from 'mongoose'
import { routes } from './routes'

export const app = express()
if (process.env.TRUST_PROXY_HOPS === '1') app.set('trust proxy', 1)
app.use(helmet())
app.use(cors({ methods: ['GET', 'HEAD', 'POST'] }))
app.get(['/api/health', '/health'], (_, res) => {
  const ok = mongoose.connection.readyState === 1
  res.status(ok ? 200 : 503).json({ ok })
})
app.use('/api/v1', routes)
app.use((_, res) => { res.status(404).json({ error: 'Route not found' }) })

const handleError: ErrorRequestHandler = (err, _req, res, _next) => {
  const invalid = err instanceof URIError || err.status === 400 || err.status === 413
  console.error(invalid ? 'Malformed request' : 'Library request failed')
  res.status(invalid ? 400 : 503).json({ error: invalid ? 'Invalid request' : 'Library unavailable' })
}
app.use(handleError)

