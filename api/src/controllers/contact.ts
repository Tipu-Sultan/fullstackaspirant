import type { RequestHandler } from 'express'
import { parseContact } from '../helpers/contact'
import { sendContact } from '../services/contact'

export const contact: RequestHandler = async (req, res) => {
  const input = parseContact(req.body)
  if (!input) {
    res.status(400).json({ error: 'Check your details.' })
    return
  }
  try {
    if (await sendContact(input)) {
      res.status(202).json({ accepted: true })
      return
    }
  } catch {
    // Keep provider details and submitted personal data out of responses.
  }
  res.status(503).json({ error: 'Email unavailable. Please use the email link.' })
}
