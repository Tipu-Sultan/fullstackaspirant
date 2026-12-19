import type { RequestHandler } from 'express'
import { kinds, Showcase } from '../models/showcase'
import { items, parseItem } from '../services/showcase'

export function listItems(admin: boolean): RequestHandler {
  return async (req, res) => {
    const kind = kinds.find(value => value === req.params.kind)
    if (!kind) {
      res.status(404).json({ error: 'Unknown collection.' })
      return
    }
    res.json({ items: await items(kind, admin) })
  }
}

export const saveItem: RequestHandler = async (req, res) => {
  const kind = kinds.find(value => value === req.params.kind)
  const { item, action, version } = req.body || {}
  const id = String(req.params.id || '')
  const parsed = kind && parseItem(kind, item)
  if (!kind || (id && (!/^[a-f0-9]{24}$/.test(id) || !Number.isSafeInteger(version))) ||
      (action !== 'save' && action !== 'remove') || (action === 'remove' && !id) || (action === 'save' && !parsed)) {
    res.status(400).json({ error: 'Check the title and link for this collection.' })
    return
  }
  const saved = id ? await Showcase.findOneAndUpdate(
    { _id: id, kind, __v: version, removed: false },
    { $set: action === 'remove' ? { removed: true, published: false } : parsed!, $inc: { __v: 1 } },
    { runValidators: true, returnDocument: 'after' }
  ) : await Showcase.create({ ...parsed, kind })
  if (!saved) res.status(409).json({ error: 'This entry changed. Reload to get the latest version.' })
  else res.status(id ? 200 : 201).json({ id: saved.id })
}
