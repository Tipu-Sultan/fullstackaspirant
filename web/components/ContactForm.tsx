'use client'

import { useState, type FormEvent, type ReactNode } from 'react'
import Loader from './Loader'
import { Send, UserRound, Mail, Phone, MessageSquare } from 'lucide-react'
import { phoneError } from '../lib/contact'

function Field({ label, children, error }: { label: string, children: ReactNode, error?: string }) {
  const Icon = label === 'Name' ? UserRound : label === 'Email' ? Mail : label === 'Message' ? MessageSquare : Phone
  return <label><span className="inlineIcon"><Icon size={16}/>{label}</span>{children}<span className="fieldError" aria-live="polite">{error}</span></label>
}

export default function ContactForm({ endpoint }: { endpoint: string }) {
  const [errors, setErrors] = useState<Record<string,string>>({})
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form))
    const issues: Record<string,string> = {}
    if (!String(values.name).trim()) issues.name = 'Enter your name.'
    if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(String(values.email))) issues.email = 'Enter a valid email address.'
    const phone = phoneError(String(values.phone))
    if (phone) issues.phone = phone
    if (String(values.message).trim().length < 10) issues.message = 'Write at least 10 characters.'
    setErrors(issues)
    if (Object.keys(issues).length) {
      setStatus('')
      form.querySelector<HTMLElement>('[name="' + Object.keys(issues)[0] + '"]')?.focus()
      return
    }
    setBusy(true)
    setStatus('')
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
        signal: AbortSignal.timeout(45000)
      })
      if (response.status === 202 && (await response.json()).accepted) {
        form.reset()
        setStatus('Thanks! Your message was accepted for delivery.')
      } else if (response.status === 429) {
        setStatus('Too many attempts. Please wait 15 minutes or email directly.')
      } else if (response.status === 400) {
        setStatus('Check your email and phone number, then try again.')
      } else {
        setStatus('Email service unavailable. Please use the email link.')
      }
    } catch {
      setStatus('Couldn’t confirm delivery. You can also email us directly.')
    } finally {
      setBusy(false)
    }
  }

  return <form noValidate onInput={e => {
    const name = (e.target as HTMLInputElement).name
    setErrors(previous => ({ ...previous, [name]: '' }))
  }} className="contactForm" method="post" onSubmit={submit}>
    <Field label="Name" error={errors.name}><input name="name" aria-invalid={!!errors.name} autoComplete="name" maxLength={80}/></Field>
    <Field label="Email" error={errors.email}><input type="email" name="email" aria-invalid={!!errors.email} autoComplete="email" maxLength={254}/></Field>
    <Field label="Phone (optional)" error={errors.phone}>
      <input type="text" name="phone" aria-invalid={!!errors.phone} inputMode="tel" autoComplete="tel" maxLength={24}/>
    </Field>
    <input hidden name="website" tabIndex={-1} autoComplete="off"/>
    <Field label="Message" error={errors.message}><textarea name="message" aria-invalid={!!errors.message} rows={6} minLength={10} maxLength={3000}
      placeholder="Share your question or video idea (10 characters minimum)."/></Field>
    <button className="inlineIcon" disabled={busy}>{busy ? <Loader compact label="Sending…"/> : <><Send size={18}/> Send message</>}</button>
    <div role="status">{status}</div>
  </form>
}
