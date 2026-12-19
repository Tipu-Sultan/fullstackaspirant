import { Lesson } from '../models/lesson'

const fields = 'slug topic title summary -_id'
const literal = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export function topics() {
  return Lesson.distinct('topic', { published: true, deletedAt: null }).maxTimeMS(3000)
}

export function findLesson(slug: string) {
  return Lesson.findOne({ slug, published: true, deletedAt: null }).select(fields + ' body document').lean().maxTimeMS(3000)
}

export async function listLessons(topic: string, q: string, page: number, limit: number) {
  const pattern = new RegExp(literal(q), 'i')
  const filter = {
    published: true, deletedAt: null,
    ...(topic && { topic: new RegExp('^' + literal(topic) + '$', 'i') }),
    ...(q && { $or: [{ title: pattern }, { summary: pattern }, { topic: pattern }] })
  }
  const [data, total] = await Promise.all([
    Lesson.find(filter).select(fields).sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit).limit(limit).lean().maxTimeMS(3000),
    Lesson.countDocuments(filter).maxTimeMS(3000)
  ])
  return { data, total, page, limit }
}

export function lessonIndex() {
  return Lesson.find({ published: true, deletedAt: null }).select(fields)
    .sort({ createdAt: -1, _id: -1 }).maxTimeMS(5000).lean()
}
