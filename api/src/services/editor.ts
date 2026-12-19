import { cleanDocument } from '../helpers/richText'
import { Lesson } from '../models/lesson'

const subjects = ['Development', 'Polity', 'History', 'Economics', 'Geography']

export function parsePost(input: unknown) {
  if (!input || typeof input !== 'object') return null
  const { title, slug, summary, topic, body, published } = input as Record<string, unknown>
  const raw = (input as Record<string, unknown>).document
  const document = raw == null ? null : cleanDocument(raw)
  if (raw != null && !document) return null
  if (typeof title !== 'string' || !title.trim() || title.length > 180 ||
      typeof slug !== 'string' || slug.length > 100 || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) ||
      typeof summary !== 'string' || !summary.trim() || summary.length > 500 ||
      typeof topic !== 'string' || !subjects.includes(topic) ||
      typeof published !== 'boolean' || !Array.isArray(body) || !body.length || body.length > 500 ||
      body.some(p => typeof p !== 'string' || !p.trim()) || body.join('\n\n').length > 40000) return null
  return { title: title.trim(), slug, topic, summary: summary.trim(), body, document, published }
}

export async function getPosts(q: string, status: string, page: number) {
  const pattern = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
  const filter = {
    deletedAt: status === 'trash' ? { $ne: null } : null,
    ...(status === 'published' && { published: true }),
    ...(status === 'draft' && { published: false }),
    ...(q && { $or: [{ title: pattern }, { topic: pattern }, { slug: pattern }] })
  }
  const limit = 10
  const [items, total, live, drafts, trash] = await Promise.all([
    Lesson.find(filter).select('-body -document').sort({ updatedAt: -1, _id: -1 })
      .skip((page - 1) * limit).limit(limit).maxTimeMS(3000).lean(),
    Lesson.countDocuments(filter).maxTimeMS(3000),
    Lesson.countDocuments({ deletedAt: null, published: true }),
    Lesson.countDocuments({ deletedAt: null, published: false }),
    Lesson.countDocuments({ deletedAt: { $ne: null } })
  ])
  return { items, total, limit, live, drafts, trash }
}

export async function changePost(id: string, version: number, action: string, input: unknown) {
  const current = await Lesson.findOne({ _id: id, __v: version }).lean()
  if (!current) return null
  if (action === 'purge' && current.deletedAt) {
    return Lesson.findOneAndDelete({ _id: id, __v: version, deletedAt: { $ne: null } })
  }
  const changes = action === 'publish' && !current.published && !current.deletedAt ? { published: true }
    : action === 'restore' && current.deletedAt ? { deletedAt: null, published: false }
    : action === 'trash' && !current.deletedAt ? { deletedAt: new Date(), published: false }
    : action === 'save' && !current.deletedAt ? parsePost(input) : null
  if (!changes) return null

  const { title, summary, slug, body, document, topic, published, updatedAt } = current
  const revision = { title, summary, slug, body, document, topic, published, updatedAt }
  return Lesson.findOneAndUpdate({ _id: id, __v: version }, {
    $set: changes, $inc: { __v: 1 },
    $push: { history: { $each: [revision], $position: 0, $slice: 10 } }
  }, { returnDocument: 'after', runValidators: true })
}
