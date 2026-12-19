'use client'

import { createContext, useContext, useRef, useState, useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'

type Question = {
  title: string
  message: string
  action: string
  field?: string
  validate?: (value: string) => string
  image?: File
  danger?: boolean
}
type Request = Question & { complete: (value: string | null) => void }
const DialogContext = createContext<(options: Question) => Promise<string | null>>(async () => null)

export function useDialogs() {
  const ask = useContext(DialogContext)
  return {
    ask,
    approve: async (message: string, action: string) =>
      (await ask({ title: action + '?', message, action, danger: true })) !== null
  }
}

function Modal({ request, dismiss }: { request: Request, dismiss: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [value, setValue] = useState('')
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const element = dialog.current!
    const url = request.image && URL.createObjectURL(request.image)
    if (url) setPreview(url)
    element.showModal()
    element.querySelector('input')?.focus()
    return () => {
      element.close()
      if (url) URL.revokeObjectURL(url)
    }
  }, [request])

  function finish(answer: string | null) {
    dialog.current?.close()
    dismiss()
    request.complete(answer)
  }

  return <dialog ref={dialog} className="studioDialog" aria-labelledby="dialog-title"
    aria-describedby="dialog-description" onCancel={e => { e.preventDefault(); finish(null) }}>
    <form noValidate onSubmit={e => {
      e.preventDefault()
      const problem = request.validate?.(value.trim())
      if (problem) {
        setError(problem)
        dialog.current?.querySelector('input')?.focus()
      } else finish(value.trim())
    }}>
      <div className="row"><small>FullStack Aspirant</small>
        <button type="button" className="quiet" aria-label="Close" onClick={() => finish(null)}><X/></button>
      </div>
      <h2 id="dialog-title">{request.title}</h2>
      {preview && <img src={preview} alt="Selected upload preview"/>}
      <p id="dialog-description">{request.message}</p>
      {request.field && <label>{request.field}
        <input value={value} aria-invalid={!!error} aria-describedby="dialog-error" onChange={e => {
          setValue(e.target.value)
          setError('')
        }}/>
        <span id="dialog-error" className="fieldError" role="status">{error}</span>
      </label>}
      <div className="row">
        <button type="button" className="quiet" onClick={() => finish(null)}>Cancel</button>
        <button type="submit" className={request.danger ? 'danger' : ''}>{request.action}</button>
      </div>
    </form>
  </dialog>
}

export default function Dialogs({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<Request | null>(null)
  return <DialogContext.Provider value={options => new Promise(complete => setRequest({ ...options, complete }))}>
    {children}
    {request && <Modal request={request} dismiss={() => setRequest(null)}/>}
  </DialogContext.Provider>
}
