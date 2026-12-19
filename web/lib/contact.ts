export function phoneError(value: string) {
  if (!value) return ''
  const digits = value.replace(/\D/g, '')
  return /^\+?[0-9 ()-]+$/.test(value) && /^\d{7,15}$/.test(digits)
    ? '' : 'Enter 7–15 digits, optionally with a country code.'
}

