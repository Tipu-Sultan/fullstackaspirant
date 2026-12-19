import { createHash, randomUUID } from 'node:crypto'
import type { RequestHandler } from 'express'

function format(file: Buffer) {
  if (file.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') return 'png'
  if (file.subarray(0, 3).toString('hex') === 'ffd8ff') return 'jpeg'
  if (file.toString('ascii', 0, 4) === 'RIFF' && file.toString('ascii', 8, 12) === 'WEBP') return 'webp'
}

export const uploadImage: RequestHandler = async (req, res) => {
  const cloud = (process.env.CLOUDINARY_CLOUD_NAME || process.env.MY_CLOUDNARY_NAME)
  const key = process.env.CLOUDINARY_API_KEY || process.env.CLOUDNARY_API_KEY
  const secret = process.env.CLOUDINARY_API_SECRET || process.env.CLOUDNARY_API_SECRET
  const type = Buffer.isBuffer(req.body) && format(req.body)
  if (!type || !req.is('image/' + type)) {
    res.status(400).json({ error: 'Choose a JPEG, PNG or WebP file.' })
    return
  }
  if (!cloud || !key || !secret || !/^[\w-]+$/.test(cloud)) {
    res.status(503).json({ error: 'Configure Cloudinary credentials on the API server first.' })
    return
  }
  const id = 'aspirant/' + randomUUID()
  const timestamp = String(Math.floor(Date.now() / 1000))
  const signed = 'allowed_formats=jpg,png,webp&public_id=' + id + '&timestamp=' + timestamp
  const form = new FormData()
  form.set('file', new Blob([new Uint8Array(req.body)], { type: 'image/' + type }), 'upload.' + type)
  form.set('allowed_formats', 'jpg,png,webp')
  form.set('public_id', id)
  form.set('timestamp', timestamp)
  form.set('api_key', key)
  form.set('signature', createHash('sha256').update(signed + secret).digest('hex'))
  try {
    const response = await fetch('https://api.cloudinary.com/v1_1/' + cloud + '/image/upload', {
      method: 'POST', body: form, signal: AbortSignal.timeout(30000)
    })
    const data = await response.json()
    if (!response.ok || data.public_id !== id || !['jpg','png','webp'].includes(data.format) ||
        !Number.isSafeInteger(data.version)) throw new Error('Upload rejected')
    res.status(201).json({ src: 'https://res.cloudinary.com/' + cloud +
      '/image/upload/c_limit,w_1600,f_auto,q_auto/v' + data.version + '/' + id + '.' + data.format })
  } catch {
    res.status(502).json({ error: 'Cloudinary upload failed. Check the file and server credentials.' })
  }
}
