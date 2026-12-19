'use client'

import { useState, type FormEvent } from 'react'
import { ShieldCheck, MailCheck } from 'lucide-react'
import { signIn } from '../actions'

export default function Login({ uncertain }: { uncertain: boolean }) {
  const [code, setCode] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(uncertain ? 'Local sign-out complete. Server revocation could not be confirmed.' : '')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const input = new FormData(event.currentTarget)
    const credential = String(input.get('credential')).trim()
    if (code && !/^[0-9]{8}$/.test(credential)) {
      setError('Enter the eight digits from your sign-in email.')
      return
    }
    if (!code && !/^[a-f0-9]{64}$/.test(credential)) {
      setError('Paste only the 64-character ADMIN_ACCESS_KEY value, without the variable name or quotes.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const result = await signIn(code ? 'verify' : 'login', credential)
      if (result.error) setError(result.error)
      else if (code) window.location.replace('/admin')
      else setCode(true)
    } catch {
      setError('Unable to sign in. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return <form noValidate className="loginBox" onSubmit={submit} method="post">
    <div className="loginIcon">{code ? <MailCheck/> : <ShieldCheck/>}</div>
    <small>Publishing studio</small>
    <h1>{code ? 'Check your email' : 'Owner sign-in'}</h1>
    <p>{code ? 'Enter the eight-digit code sent to the owner inbox. It expires in five minutes.' :
      'Use your private admin key first. The email code comes next.'}</p>
    <label>{code ? 'Verification code' : 'Private access key'}
      <input key={String(code)} name="credential" type={code ? 'text' : 'password'} aria-invalid={!!error} aria-describedby="signInError" onChange={() => setError('')}
        inputMode={code ? 'numeric' : 'text'}
        autoComplete={code ? 'one-time-code' : 'current-password'} maxLength={code ? 8 : 128}/>
    </label>
    <span className="fieldError" role="status" id="signInError">{error}</span>
    <button disabled={busy}>{busy ? 'Please wait…' : code ? 'Verify and sign in' : 'Send sign-in code'}</button>
    {code && <button type="button" disabled={busy} className="quiet" onClick={() => { setCode(false); setError('') }}>Start again</button>}
  </form>
}
