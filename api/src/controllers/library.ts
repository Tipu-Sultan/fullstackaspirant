import type { RequestHandler } from 'express'
import * as library from '../services/library'

export const topics: RequestHandler = async (_, res) => {
  res.json({ data: await library.topics() })
}

export const list: RequestHandler = async (req, res) => {
  const { topic = '', q = '', page = '1', limit = '12' } = req.query
  if (typeof topic !== 'string' || topic.length > 60 ||
      typeof q !== 'string' || q.length > 100 ||
      typeof page !== 'string' || !/^[1-9]\d{0,3}$/.test(page) ||
      typeof limit !== 'string' || !/^[1-9]\d?$/.test(limit) || Number(limit) > 50) {
    res.status(400).json({ error: 'Invalid search or pagination parameters' })
    return
  }
  res.json(await library.listLessons(topic.trim(), q.trim(), Number(page), Number(limit)))
}

export const detail: RequestHandler<{slug: string}> = async (req, res) => {
  const { slug } = req.params
  const data = /^[a-z0-9-]{1,100}$/.test(slug) ? await library.findLesson(slug) : null
  if (!data) res.status(404).json({ error: 'Lesson not found' })
  else res.json({ data })
}

export const index: RequestHandler = async (_, res) => {
  res.json({ data: await library.lessonIndex() })
}
