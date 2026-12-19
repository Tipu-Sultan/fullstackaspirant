import { connectDatabase } from './config/database'
import { app } from './app'
import mongoose from 'mongoose'

async function start() {
  await connectDatabase()
  const port = Number(process.env.PORT || 4000)
  const server = app.listen(port, () => console.log('API listening on port ' + port))
  server.on('error', async (error: NodeJS.ErrnoException) => {
    console.error(error.code === 'EADDRINUSE'
      ? 'Port ' + port + ' is occupied. Stop the other API or set PORT and update the website API_URL.'
      : 'API could not listen on the configured port.')
    await mongoose.disconnect()
    process.exitCode = 1
  })
  process.once('SIGTERM', () => server.close(() => { void mongoose.disconnect() }))
}

start().catch(() => {
  console.error('Cannot start API. Check MONGODB_URI and MongoDB connectivity.')
  process.exitCode = 1
})
