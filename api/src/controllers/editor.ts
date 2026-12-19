import type { RequestHandler } from 'express'
import { Lesson } from '../models/lesson'
import { changePost, getPosts, parsePost } from '../services/editor'

export const list: RequestHandler = async (req, res) => {
  const { q = '', page = '1', status = 'all' } = req.query
  if (typeof q !== 'string' || q.length > 100 || typeof page !== 'string' ||
      !/^[1-9]\d{0,3}$/.test(page) || typeof status !== 'string' ||
      !['all','published','draft','trash'].includes(status)) {
    res.status(400).json({ error: 'Invalid filters.' })
    return
  }
  res.json(await getPosts(q.trim(), status, Number(page)))
}

export const detail: RequestHandler = async (req, res) => {
  const id = String(req.params.id)
  const post = /^[a-f0-9]{24}$/.test(id) ? await Lesson.findById(id).select('+history').lean() : null
  if (!post) res.status(404).json({ error: 'Post not found.' })
  else res.json(post)
}

export const write: RequestHandler = async (req, res) => {
  const { action, post, version } = req.body || {}
  const id = String(req.params.id || '')
  const parsed = parsePost(post)
  if ((!id && action !== 'save') || (action === 'save' && !parsed) ||
      (id && (!/^[a-f0-9]{24}$/.test(id) || !Number.isSafeInteger(version)))) {
    res.status(400).json({ error: 'Check the title, slug, subject, summary and body (up to 40,000 characters and 500 paragraphs).' })
    return
  }
  try {
    const saved = id ? await changePost(id, version, action, post) : await Lesson.create(parsed!)
    if (!saved) res.status(409).json({ error: 'Post changed or no longer available. Reload before saving.' })
    else res.status(id ? 200 : 201).json({ id: saved.id, slug: saved.slug })
  } catch (error) {
    if ((error as { code?: number }).code !== 11000) throw error
    res.status(409).json({ error: 'This slug already exists, possibly in trash.' })
  }
}
