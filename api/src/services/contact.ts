import { contactHtml } from '../templates/contact'
import { Resend } from 'resend'
import type { Contact } from '../helpers/contact'

export async function sendContact(input: Contact) {
  const key = process.env.RESEND_API_KEY
  if (!key) return false

  const { data, error } = await new Resend(key).emails.send({
    from: process.env.RESEND_FROM || 'FullStack Aspirant <onboarding@resend.dev>',
    to: 'aspirantfullstack@gmail.com',
    replyTo: input.email,
    subject: 'FullStack Aspirant | New contact message',
    html: contactHtml(input),
    text: [
      'Name: ' + input.name,
      'Email: ' + input.email,
      'Phone: ' + (input.phone || 'Not provided'),
      '', input.message
    ].join('\n')
  })
  return !error && Boolean(data?.id)
}
