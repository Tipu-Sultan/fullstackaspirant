'use client'

import { useDialogs } from './Dialogs'
import { useState, type FormEvent } from 'react'
import { ArrowLeft, Eye, Pencil, Save, Send } from 'lucide-react'
import { subjects } from '../../lib/subjects'
import dynamic from 'next/dynamic'
import type { JSONContent } from '@tiptap/core'
import PostBody from '../../components/PostBody'
import Art from '../art'
import { studioRequest } from './actions'
import type { Post, Snapshot } from './types'

const RichEditor = dynamic(() => import('./RichEditor'), { ssr: false, loading: () => <p>Opening editor…</p> })

const empty: Snapshot = { title: '', topic: 'Development', body: [], slug: '', summary: '', published: false }

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 100).replace(/^-+|-+$/g, '')
}

function fields(item: Snapshot) {
  const document: JSONContent = item.document || { type: 'doc', content: item.body.length
    ? item.body.map(text => ({ type: 'paragraph', content: [{ type: 'text', text }] }))
    : [{ type: 'paragraph' }] }
  return { document, title: item.title, topic: item.topic, summary: item.summary, slug: item.slug, body: item.body.join('\n\n') }
}

export default function Editor({ original, close }: { original?: Post, close: (notice?: string) => void }) {
  const [value, setValue] = useState(fields(original || empty))
  const [generation, setGeneration] = useState(0)
  const [uploading, setUploading] = useState(false)
  const [customSlug, setCustomSlug] = useState(Boolean(original))
  const [preview, setPreview] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const dirty = JSON.stringify(value) !== JSON.stringify(fields(original || empty))
  const paragraphs = value.body.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean)

  const { approve } = useDialogs()
  const [errors, setErrors] = useState<Record<string, string>>({})
  function clearError(key: string) {
    if (errors[key]) setErrors(previous => ({ ...previous, [key]: '' }))
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || uploading) return
    const submitter = (event.nativeEvent as SubmitEvent).submitter
    if (!(submitter instanceof HTMLButtonElement)) return
    const published = submitter.value === 'publish'
    const issues: Record<string, string> = {}
    if (!value.title.trim()) issues.title = 'Give this post a title.'
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(value.slug)) issues.slug = 'Use lowercase letters, numbers and single hyphens.'
    if (!value.summary.trim()) issues.summary = 'Add a short introduction for the library.'
    if (!paragraphs.length) issues.body = 'Add at least one paragraph.'
    else if (paragraphs.length > 500 || value.body.length > 40000) issues.body = 'Keep the post under 500 paragraphs and 40,000 characters.'
    setErrors(issues)
    if (Object.keys(issues).length) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>('.editor [aria-invalid=true], .editor .writing')?.focus())
      return
    }
    if (original?.published && !published && !await approve('Remove the live post and keep these edits as a draft?', 'Unpublish')) return
    if (original?.published && value.slug !== original.slug && !await approve('Changing the slug breaks the previous public link. Continue?', 'Change link')) return
    setBusy(true)
    setError('')
    try {
      const response = await studioRequest(original ? 'posts/' + original._id : 'posts', {
        action: 'save', version: original?.__v,
        post: { ...value, document: JSON.stringify(value.document), body: paragraphs, published }
      })
      if (response.error?.includes('slug already')) setErrors({ slug: response.error })
      else if (response.error) setError(response.error)
      else close(published ? 'Post published.' : 'Draft saved.')
    } catch {
      setError('Save could not be confirmed. Check the library before retrying.')
    } finally {
      setBusy(false)
    }
  }

  return <section>
    <div className="row">
      <button className="quiet" disabled={busy || uploading} onClick={async () => {
        if (!dirty || await approve('Discard unsaved edits?', 'Discard edits')) close()
      }}><ArrowLeft/> All posts</button>
      <button className="quiet" disabled={uploading || busy} onClick={() => setPreview(!preview)}>
        {preview ? <><Pencil/> Edit</> : <><Eye/> Preview</>}
      </button>
    </div>
    {preview && <article className="postPreview">
      <Art topic={value.topic}/><small>{value.topic}</small>
      <h1>{value.title || 'Untitled'}</h1>
      <PostBody document={value.document} body={paragraphs}/>
    </article>}
    <form noValidate className="editor" onSubmit={save} hidden={preview}>
      <h1>{original ? 'Edit post' : 'New post'}</h1>
      <p>{dirty ? 'Unsaved changes' : original?.published ? 'Published' : 'Draft'} · {paragraphs.join(' ').split(/\s+/).filter(Boolean).length} words</p>
      <fieldset disabled={busy}>
        <label>Title<input aria-invalid={!!errors.title} maxLength={180} value={value.title} onChange={e => {
          clearError('title')
          if (!customSlug) clearError('slug')
          const title = e.target.value
          setValue({ ...value, title, slug: customSlug ? value.slug : slugify(title) })
        }}/><span className="fieldError">{errors.title}</span></label>
        <div className="editorPair">
          <label>Subject<select value={value.topic} onChange={e => setValue({ ...value, topic: e.target.value })}>
            <optgroup label="Software developer"><option>Development</option></optgroup>
            <optgroup label="Aspirant">{subjects.slice(1).map(s => <option key={s.name}>{s.name}</option>)}</optgroup>
          </select></label>
          <label>URL slug<input aria-invalid={!!errors.slug} maxLength={100} value={value.slug}
            placeholder="short-post-name" onChange={e => {
              clearError('slug')
              setCustomSlug(true)
              setValue({ ...value, slug: e.target.value })
            }}/><span className="fieldError">{errors.slug}</span></label>
        </div>
        <label>Search and card summary<textarea aria-invalid={!!errors.summary} rows={3} maxLength={500} value={value.summary}
          onChange={e => { clearError('summary'); setValue({ ...value, summary: e.target.value }) }}/><span className="fieldError">{errors.summary}</span></label>
        <strong>Post body</strong>
        {errors.body && <span role="status" className="fieldError">{errors.body}</span>}
        <RichEditor key={generation} initial={value.document} uploading={setUploading}
          onChange={(document, body) => { clearError('body'); setValue(previous => ({ ...previous, document, body })) }}/>
        {Boolean(original?.history?.length) && <details>
          <summary>Previous versions ({original?.history?.length})</summary>
          {original?.history?.map((item, i) => <div className="row revision" key={i}>
            <span>{item.title} · {item.updatedAt && new Date(item.updatedAt).toLocaleString()}</span>
            <button type="button" className="quiet" onClick={async () => {
              if (!dirty || await approve('Replace unsaved edits with this version?', 'Load version')) {
                setErrors({})
                setError('')
                setValue(fields(item))
                setGeneration(n => n + 1)
                setCustomSlug(true)
                setPreview(true)
              }
            }}>Load version</button>
          </div>)}
        </details>}
        {error && <p role="alert">{error} <a href="/admin/login" target="_blank" rel="noopener">Open sign-in</a></p>}
        <div className="row">
          <button type="submit" disabled={uploading} value="draft" className="quiet"><Save/>{original?.published ? 'Unpublish to draft' : 'Save draft'}</button>
          <button type="submit" disabled={uploading} value="publish"><Send/>{busy ? 'Saving…' : original?.published ? 'Update live post' : 'Publish'}</button>
        </div>
      </fieldset>
    </form>
  </section>
}
