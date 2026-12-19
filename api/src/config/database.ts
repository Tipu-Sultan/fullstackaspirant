import 'dotenv/config'
import mongoose from 'mongoose'

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error('Set MONGODB_URI in the API environment')
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000, maxPoolSize: 10 })
}
