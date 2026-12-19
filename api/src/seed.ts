import mongoose from 'mongoose'
import { lessons } from './samples'
import { Lesson } from './models/lesson'
import { connectDatabase } from './config/database'

async function seed() {
  await connectDatabase()
  await Lesson.init()
  for (const item of lessons) {
    if (!await Lesson.exists({ slug: item.slug })) {
      await Lesson.create({ ...item, published: true })
    }
  }
  console.log('Sample lessons ready')
}

seed().catch(() => {
  console.error('Seed failed. Check MONGODB_URI and database permissions.')
  process.exitCode = 1
}).finally(() => mongoose.disconnect())
