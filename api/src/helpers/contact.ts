export function validPhone(value: string) {
  return /^\+?[0-9 ()-]+$/.test(value) && /^\d{7,15}$/.test(value.replace(/\D/g, ''))
}

export function parseContact(body: unknown) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null
  const { name, email, message, phone = '', website = '' } = body as Record<string, unknown>
  if (website !== '' || typeof name !== 'string' || typeof email !== 'string' ||
      typeof phone !== 'string' || typeof message !== 'string') return null
  if (!name.trim() || name.length > 80 || /[\r\n]/.test(name) ||
      email.length > 254 || !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email) ||
      phone.length > 24 || (phone && !validPhone(phone)) ||
      message.trim().length < 10 || message.length > 3000) return null
  return { name: name.trim(), email, phone, message: message.trim() }
}

export type Contact = NonNullable<ReturnType<typeof parseContact>>
